import { useState } from "react";
import Button from "@/components/common/Button";
import FilterBar from "@/components/common/FilterBar";
import QueryBoundary from "@/components/common/QueryBoundary";
import FormRevisionModal from "@/components/settings/form-revisions/FormRevisionModal";
import FormRevisionTable from "@/components/settings/form-revisions/FormRevisionTable";
import { useCan } from "@/hooks/useAuth";
import { useFormRevisions } from "@/hooks/useFormRevisions";

const FormRevisionSettings = () => {
  const revisions = useFormRevisions();
  const canManage = useCan()("manageSettings");
  const [adding, setAdding] = useState(false);

  return (
    <>
      <FilterBar
        actions={
          canManage && (
            <Button disabled={!revisions.data} onClick={() => setAdding(true)}>
              เพิ่มครั้งที่แก้ไข
            </Button>
          )
        }
      >
        <p className="text-muted">ใช้เป็นข้อความท้ายกระดาษในหน้าพิมพ์</p>
      </FilterBar>
      <QueryBoundary query={revisions}>
        {(data) => <FormRevisionTable revisions={data} />}
      </QueryBoundary>
      {adding && revisions.data && (
        <FormRevisionModal
          revisions={revisions.data}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
};

export default FormRevisionSettings;
