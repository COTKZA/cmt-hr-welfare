import { Plus } from "lucide-react";
import { useState } from "react";
import Button from "@/components/common/Button";
import PageHeader from "@/components/common/PageHeader";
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
      <PageHeader
        description="ใช้เป็นข้อความท้ายกระดาษในหน้าพิมพ์"
        actions={
          canManage && (
            <Button disabled={!revisions.data} onClick={() => setAdding(true)}>
              <Plus size={18} aria-hidden /> เพิ่มครั้งที่แก้ไข
            </Button>
          )
        }
      />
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
