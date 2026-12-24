import request from 'supertest';
import { SIGNATURE, startApp } from './setup.js';

type Agent = ReturnType<typeof request.agent>;

describe('Welfare API (e2e)', () => {
  let context: Awaited<ReturnType<typeof startApp>>;
  let admin: Agent;
  let hr: Agent;
  let ceo: Agent;
  let departmentId: number;
  let employeeId: number;

  beforeAll(async () => {
    context = await startApp();
    admin = await context.signInAs('admin');
    hr = await context.signInAs('hr');
    ceo = await context.signInAs('ceo');

    const department = await admin
      .post('/api/departments')
      .send({ code: 'hr', nameTh: 'ทรัพยากรบุคคล' })
      .expect(201);
    expect(department.body.code).toBe('HR');
    departmentId = department.body.id;
    const companies = await admin.get('/api/companies').expect(200);
    const employee = await hr
      .post('/api/employees')
      .send({
        companyId: companies.body[0].id,
        employeeCode: 'E001',
        firstName: 'สมชาย',
        lastName: 'ใจดี',
        departmentId,
        hireDate: '2020-01-15',
      })
      .expect(201);
    employeeId = employee.body.id;
  }, 60_000);

  afterAll(() => context?.stop());

  describe('sign-in and permissions', () => {
    it('refuses anonymous calls and a wrong password', async () => {
      const server = context.app.getHttpServer();
      await request(server).get('/api/employees').expect(401);
      await request(server)
        .post('/api/auth/sign-in')
        .send({ username: 'hr.user', password: 'wrong' })
        .expect(401);
    });

    it('never returns the password hash', async () => {
      const { body } = await admin.get('/api/users').expect(200);
      expect(body).toHaveLength(3);
      expect(JSON.stringify(body)).not.toMatch(/scrypt|password/i);
    });

    it('limits users and settings to admin, and writes to admin and hr', async () => {
      await hr.get('/api/users').expect(403);
      await hr
        .post('/api/departments')
        .send({ code: 'X', nameTh: 'x' })
        .expect(403);
      await ceo.post('/api/sick-visits').send({}).expect(403);
      await ceo.get('/api/funeral-rates').expect(403);
    });

    it('keeps the last admin', async () => {
      const { body } = await admin.get('/api/users').expect(200);
      const { id } = body.find((u: { role: string }) => u.role === 'admin');
      await admin.patch(`/api/users/${id}`).send({ role: 'hr' }).expect(400);
      await admin.delete(`/api/users/${id}`).expect(400);
    });

    it('ends the sessions of a user whose password is reset', async () => {
      const created = await admin
        .post('/api/users')
        .send({
          username: 'temp.user',
          fullName: 'ชั่วคราว',
          role: 'hr',
          password: 'first-password',
        })
        .expect(201);
      const signIn = await request(context.app.getHttpServer())
        .post('/api/auth/sign-in')
        .send({ username: 'temp.user', password: 'first-password' })
        .expect(200);
      const cookie = signIn.headers['set-cookie'][0].split(';')[0];
      const me = () =>
        request(context.app.getHttpServer())
          .get('/api/auth/me')
          .set('Cookie', cookie);
      await me().expect(200);
      await admin
        .post(`/api/users/${created.body.id}/reset-password`)
        .send({ password: 'second-password' })
        .expect(204);
      await me().expect(401);
      await admin.delete(`/api/users/${created.body.id}`).expect(204);
    });
  });

  it('keeps positions by Thai name, with an optional English name', async () => {
    const position = { nameTh: 'พนักงานทอมือ', nameEn: 'Hand Tufter' };
    const created = await admin
      .post('/api/positions')
      .send(position)
      .expect(201);
    expect(created.body).toEqual({
      ...position,
      id: created.body.id,
      isActive: true,
    });
    await admin.post('/api/positions').send(position).expect(409);
    await admin.post('/api/positions').send({ nameEn: 'x' }).expect(400);
    await hr.post('/api/positions').send({ nameTh: 'x' }).expect(403);
    const cleared = await admin
      .patch(`/api/positions/${created.body.id}`)
      .send({ nameEn: '' })
      .expect(200);
    expect(cleared.body).toMatchObject({ ...position, nameEn: null });

    const employee = await hr
      .patch(`/api/employees/${employeeId}`)
      .send({ positionId: created.body.id, titlePrefix: 'นาย' })
      .expect(200);
    expect(employee.body).toMatchObject({
      titlePrefix: 'นาย',
      position: { id: created.body.id, nameTh: position.nameTh },
    });
    const total = async (positionId: number) =>
      (await hr.get('/api/employees').query({ positionId }).expect(200)).body
        .total;
    expect(await total(created.body.id)).toBe(1);
    expect(await total(created.body.id + 1)).toBe(0);
  });

  it('lets only temporary employees have no hire date', async () => {
    const companies = await admin.get('/api/companies').expect(200);
    const input = {
      companyId: companies.body[0].id,
      employeeCode: 'T001',
      firstName: 'ชั่วคราว',
      lastName: 'ทดสอบ',
      departmentId,
      hireDate: null,
    };
    await hr.post('/api/employees').send(input).expect(400); // defaults to PERMANENT
    const created = await hr
      .post('/api/employees')
      .send({ ...input, employeeType: 'TEMPORARY' })
      .expect(201);
    expect(created.body).toMatchObject({
      employeeType: 'TEMPORARY',
      hireDate: null,
    });
    const url = `/api/employees/${created.body.id}`;
    await hr.patch(url).send({ employeeType: 'PERMANENT' }).expect(400);

    const list = await hr
      .get('/api/employees')
      .query({ employeeType: 'TEMPORARY' })
      .expect(200);
    expect(list.body.items.map((e: { id: number }) => e.id)).toEqual([
      created.body.id,
    ]);
    // Service cannot be calculated without a hire date.
    await hr
      .get('/api/funeral-claims/estimate')
      .query({
        employeeId: created.body.id,
        relationshipCode: 'FATHER',
        deathDate: '2026-12-09',
        serviceUntilDate: '2026-12-09',
      })
      .expect(400);

    const hired = await hr
      .patch(url)
      .send({ employeeType: 'PERMANENT', hireDate: '2026-12-01' })
      .expect(200);
    expect(hired.body.hireDate).toBe('2026-12-01');
    await hr.patch(url).send({ hireDate: null }).expect(400);
    // Reset to a temporary employee without a hire date, who must not be
    // eligible in the uniform survey test below.
    await hr
      .patch(url)
      .send({ employeeType: 'TEMPORARY', hireDate: null })
      .expect(200);
  });

  it('runs a memo from draft to closed, and links it to a sick visit', async () => {
    const visit = await hr
      .post('/api/sick-visits')
      .send({
        employeeId,
        visitDate: '2026-12-01',
        visitCost: 500.5,
        illnessCause: 'ไข้หวัดใหญ่',
      })
      .expect(201);
    expect(visit.body).toMatchObject({
      status: 'WAITING_APPROVAL',
      visitCost: 500.5,
      department: { id: departmentId },
    });

    const memoInput = {
      departmentId,
      toText: 'ผู้จัดการ',
      subject: 'รายงานการเยี่ยมไข้',
      urgency: 'IMMEDIATE',
      body: 'รายละเอียด',
      reqHandle: true,
      reqFile: false,
      reqApproval: false,
      reqComment: false,
      reqContact: true,
      contactByTime: '16:30',
      reqReturn: false,
      reqInform: false,
    };
    await hr
      .post('/api/memos')
      .send({ ...memoInput, contactByTime: null })
      .expect(400);
    const [memo, second] = await Promise.all([
      hr.post('/api/memos').send({ ...memoInput, sickVisitId: visit.body.id }),
      hr.post('/api/memos').send(memoInput),
    ]);
    expect([memo.status, second.status]).toEqual([201, 201]);
    // Concurrent requests must get different numbers.
    expect(new Set([memo.body.memoNo, second.body.memoNo]).size).toBe(2);
    expect(memo.body).toMatchObject({
      contactByTime: '16:30',
      preparedBy: 'ผู้ใช้ hr',
    });

    const url = `/api/memos/${memo.body.id}`;
    await ceo.post(`${url}/approve`).expect(409); // not reviewed yet
    await hr.post(`${url}/review`).expect(200);
    const { departmentId: _, ...changes } = memoInput;
    const edited = await hr.patch(url).send(changes).expect(200);
    expect(edited.body.status).toBe('WAITING_REVIEW'); // edits require a new review
    await hr.post(`${url}/review`).expect(200);
    await hr.post(`${url}/approve`).expect(403);
    const approved = await ceo.post(`${url}/approve`).expect(200);
    expect(approved.body).toMatchObject({
      status: 'APPROVED',
      approvedBy: 'ผู้ใช้ ceo',
    });
    await hr.patch(url).send(changes).expect(409);
    await hr.delete(url).expect(409);

    const answered = await hr
      .post(`${url}/responses`)
      .send({
        viaDirect: true,
        viaPhone: false,
        viaMeeting: false,
        viaMorningTalk: false,
        handledById: employeeId,
        handledDate: '2026-12-02',
      })
      .expect(201);
    const responseId = answered.body.responses[0].id;
    const closed = await ceo
      .post(`${url}/responses/${responseId}/close`)
      .send({})
      .expect(200);
    expect(closed.body.responses[0].closedBy).toBe('ผู้ใช้ ceo');
    const print = await ceo.get(`${url}/print`).expect(200);
    expect(print.body.form.formCode).toBe('FR-GA-004');
  });

  it('hides the illness cause from ceo everywhere', async () => {
    const { body } = await hr.get('/api/sick-visits').expect(200);
    const { id, memo } = body.items[0];
    expect(body.items[0].illnessCause).toBe('ไข้หวัดใหญ่');
    expect(memo.memoNo).toMatch(/^HR-\d{4}-00\d$/);
    for (const path of [
      '/api/sick-visits',
      `/api/sick-visits/${id}`,
      '/api/sick-visits/print?from=2026-01-01&to=2026-12-31',
      `/api/employees/${employeeId}/welfare-history`,
      '/api/dashboard',
    ]) {
      const response = await ceo.get(path).expect(200);
      expect(JSON.stringify(response.body)).not.toMatch(/ไข้หวัดใหญ่|illness/);
    }
  });

  it('approves a sick visit, stores the signature once, then locks it', async () => {
    const list = await hr.get('/api/sick-visits').expect(200);
    const url = `/api/sick-visits/${list.body.items[0].id}`;
    const receipt = { receivedByName: 'ญาติ', signature: SIGNATURE };
    await hr.post(`${url}/receive`).send(receipt).expect(409); // not approved yet
    await hr
      .post(`${url}/approve`)
      .send({ approvedDate: '2026-12-03' })
      .expect(200);
    await hr
      .post(`${url}/receive`)
      .send({ ...receipt, signature: 'data:image/png;base64,AAAA' })
      .expect(400);
    const received = await hr.post(`${url}/receive`).send(receipt).expect(200);
    expect(received.body.status).toBe('RECEIVED');
    await hr.post(`${url}/receive`).send(receipt).expect(409);
    await hr.patch(url).send({ visitCost: 1 }).expect(409);
    await hr.delete(url).expect(409);

    const file = `/api/files/signatures/${received.body.signature}`;
    const image = await ceo.get(file).expect(200);
    expect(image.headers['content-type']).toContain('image/png');
    await request(context.app.getHttpServer()).get(file).expect(401);
  });

  it('suggests a relative benefit from the rates and leaves SELF to hr', async () => {
    const rate = {
      relationshipCode: 'FATHER',
      minServiceMonths: 60,
      maxServiceMonths: null,
      amount: 3000,
      effectiveFrom: '2020-01-01',
      effectiveTo: null,
    };
    await admin.post('/api/funeral-rates').send(rate).expect(201);
    await admin
      .post('/api/funeral-rates')
      .send({ ...rate, minServiceMonths: 100 })
      .expect(409); // overlapping range

    const claim = {
      notifiedDate: '2026-12-10',
      employeeId,
      deceasedName: 'สมศักดิ์ ใจดี',
      relationshipCode: 'FATHER',
      deathDate: '2026-12-09',
      serviceUntilDate: '2026-12-09',
    };
    const created = await hr
      .post('/api/funeral-claims')
      .send(claim)
      .expect(201);
    expect(created.body).toMatchObject({
      claimYearBe: 2569,
      seqNo: 1,
      hireDate: '2020-01-15',
      serviceMonths: 82, // calculated by MySQL
      suggestedAmount: 3000,
    });
    const estimate = await hr
      .get('/api/funeral-claims/estimate')
      .query({
        employeeId,
        relationshipCode: 'FATHER',
        deathDate: claim.deathDate,
        serviceUntilDate: claim.serviceUntilDate,
      })
      .expect(200);
    expect(estimate.body.serviceMonths).toBe(82); // matches MySQL

    await hr
      .post('/api/funeral-claims')
      .send({ ...claim, relationshipCode: 'SELF' })
      .expect(400); // missing informant name
    const self = await hr
      .post('/api/funeral-claims')
      .send({ ...claim, relationshipCode: 'SELF', informantName: 'ภรรยา' })
      .expect(201);
    expect(self.body).toMatchObject({ seqNo: 2, suggestedAmount: null });

    // When the employee is the deceased, the rate depends on their level.
    const selfRate = {
      ...rate,
      relationshipCode: 'SELF',
      minServiceMonths: 0,
      minLevel: 10,
      maxLevel: 12,
      amount: 5000,
    };
    await admin
      .post('/api/funeral-rates')
      .send({ ...selfRate, maxLevel: null })
      .expect(400);
    await admin.post('/api/funeral-rates').send(selfRate).expect(201);
    await admin
      .post('/api/funeral-rates')
      .send({ ...selfRate, minLevel: 12, maxLevel: 12 })
      .expect(409); // overlapping levels
    await admin
      .post('/api/funeral-rates')
      .send({ ...selfRate, minLevel: 4, maxLevel: 9, amount: 15000 })
      .expect(201);
    const suggested = async () =>
      (await hr.get(`/api/funeral-claims/${self.body.id}`).expect(200)).body
        .suggestedAmount;
    expect(await suggested()).toBeNull(); // the employee has no level yet
    await hr
      .patch(`/api/employees/${employeeId}`)
      .send({ level: 11 })
      .expect(200);
    expect(await suggested()).toBe(5000);

    // A company with its own rates does not use the general ones.
    const companies = await admin.get('/api/companies').expect(200);
    await admin
      .post('/api/funeral-rates')
      .send({ ...selfRate, companyId: companies.body[0].id, amount: 1000 })
      .expect(201);
    expect(await suggested()).toBe(1000);

    const url = `/api/funeral-claims/${created.body.id}`;
    await hr.post(`${url}/settle`).send({ benefitAmount: 3000 }).expect(200);
    await hr.patch(url).send(claim).expect(409);
    await hr.delete(`${url}/settle`).expect(200);
    await hr
      .patch(url)
      .send({ ...claim, deathDate: '2026-12-11' })
      .expect(400);
    const print = await ceo
      .get('/api/funeral-claims/print?year=2569')
      .expect(200);
    expect(print.body.rows).toHaveLength(2);
    expect(print.body.rows[1].employeeOrInformant).toBe('ภรรยา');
  });

  it('issues new-hire items at the current price, once per employee', async () => {
    const items = await admin.get('/api/welfare-items').expect(200);
    const variantOf = (code: string, size: string) =>
      items.body
        .find((item: { code: string }) => item.code === code)
        .variants.find((v: { sizeCode: string }) => v.sizeCode === size).id;
    const shirt = variantOf('POLO_M', 'L');
    const issue = {
      issueDate: '2026-12-15',
      employeeId,
      items: [{ variantId: shirt, quantity: 2 }],
    };
    await hr.post('/api/new-hire-issues').send(issue).expect(400); // no price yet
    await admin
      .patch(`/api/item-variants/${shirt}`)
      .send({ currentPrice: 250.25 })
      .expect(204);
    await hr
      .post('/api/new-hire-issues')
      .send({
        ...issue,
        items: [{ variantId: variantOf('POLO', 'L'), quantity: 1 }],
      })
      .expect(400); // survey-only item
    const created = await hr
      .post('/api/new-hire-issues')
      .send(issue)
      .expect(201);
    expect(created.body).toMatchObject({ totalPrice: 500.5, shirtQuantity: 2 });
    await hr.post('/api/new-hire-issues').send(issue).expect(409);

    // Existing documents keep their price after a price change.
    await admin
      .patch(`/api/item-variants/${shirt}`)
      .send({ currentPrice: 300 })
      .expect(204);
    const url = `/api/new-hire-issues/${created.body.id}`;
    const updated = await hr.patch(url).send(issue).expect(200);
    expect(updated.body.items[0].unitPrice).toBe(250.25);
    await hr.post(`${url}/receive`).send({ signature: SIGNATURE }).expect(200);
    await hr.patch(url).send(issue).expect(409);
    const print = await ceo
      .get('/api/new-hire-issues/print?date=2026-12-15')
      .expect(200);
    expect(print.body.rows[0]).toMatchObject({
      sizes: { POLO_M: 'L' },
      shirtQuantity: 2,
      totalPrice: 500.5,
    });
  });

  it('surveys uniforms for eligible employees only, within the quota', async () => {
    const survey = await hr
      .post('/api/uniform-surveys')
      .send({
        surveyYearBe: 2569,
        returnDueDate: '2026-12-31',
        serviceCutoffDate: '2026-12-31',
        minServiceMonths: 12,
        maxShirts: 2,
      })
      .expect(201);
    const url = `/api/uniform-surveys/${survey.body.id}`;
    const companies = await admin.get('/api/companies').expect(200);
    const newcomer = await hr
      .post('/api/employees')
      .send({
        companyId: companies.body[0].id,
        employeeCode: 'E002',
        firstName: 'มาใหม่',
        lastName: 'เพิ่งเข้า',
        departmentId,
        hireDate: '2026-11-01',
      })
      .expect(201);
    const eligible = await hr.get(`${url}/employees`).expect(200);
    expect(
      eligible.body.map((row: { employee: { id: number } }) => row.employee.id),
    ).toEqual([employeeId]);

    const items = await hr.get('/api/welfare-items').expect(200);
    const polo = items.body.find((i: { code: string }) => i.code === 'POLO');
    const answer = (quantity: number) => ({
      items: [{ variantId: polo.variants[1].id, quantity }],
    });
    const mine = `${url}/responses/${employeeId}`;
    await hr.put(mine).send(answer(3)).expect(400);
    await hr
      .put(`${url}/responses/${newcomer.body.id}`)
      .send(answer(1))
      .expect(400);
    await hr.put(mine).send(answer(1)).expect(204);
    await hr.put(mine).send(answer(2)).expect(204);

    const summary = await ceo.get(`${url}/summary`).expect(200);
    expect(summary.body).toEqual([
      { itemCode: 'POLO', itemName: polo.nameTh, sizes: { M: 2 }, total: 2 },
    ]);
    await hr.post(`${mine}/receive`).send({ signature: SIGNATURE }).expect(204);
    await hr.put(mine).send(answer(1)).expect(409);
    await hr.delete(mine).expect(409);
    const print = await ceo
      .get(`${url}/print?departmentId=${departmentId}`)
      .expect(200);
    expect(print.body.rows[0].quantities.POLO).toEqual([
      null,
      2,
      null,
      null,
      null,
      null,
    ]);
    const list = await ceo.get('/api/uniform-surveys').expect(200);
    expect(list.body[0]).toMatchObject({
      eligibleCount: 1,
      respondedCount: 1,
      receivedCount: 1,
    });
    // Search terms with special characters are escaped.
    const none = await hr
      .get(`${url}/employees`)
      .query({ q: "%'" })
      .expect(200);
    expect(none.body).toEqual([]);
  });

  it('does not delete a user who signed a document', async () => {
    const { body } = await admin.get('/api/users').expect(200);
    const signer = body.find(
      (u: { username: string }) => u.username === 'ceo.user',
    );
    await admin.delete(`/api/users/${signer.id}`).expect(409);
  });

  it('summarises pending work', async () => {
    const { body } = await ceo.get('/api/dashboard').expect(200);
    expect(body.pending.funeralClaimsToSettle.total).toBe(2);
    expect(body.pending.memosToReview.total).toBe(1);
    expect(body.summary).toMatchObject({ activeEmployees: 3, funeralCount: 2 });
  });
});
