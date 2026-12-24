import { Plus } from "lucide-react";
import { useState } from "react";
import Button from "@/components/common/Button";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import ItemFormModal from "@/components/settings/welfare-items/ItemFormModal";
import ItemTable from "@/components/settings/welfare-items/ItemTable";
import VariantPriceModal from "@/components/settings/welfare-items/VariantPriceModal";
import { useCan } from "@/hooks/useAuth";
import { useWelfareItems } from "@/hooks/useWelfareItems";
import type { WelfareItem } from "@/types/welfare-items";

type OpenModal =
  { type: "create" } | { type: "edit" | "prices"; item: WelfareItem };

const WelfareItemSettings = () => {
  const items = useWelfareItems();
  const canManage = useCan()("manageSettings");
  const [modal, setModal] = useState<OpenModal | null>(null);
  const close = () => setModal(null);

  return (
    <>
      <PageHeader
        description="ต้องกำหนดราคาก่อน จึงเบิกให้พนักงานเริ่มงานใหม่ได้"
        actions={
          canManage && (
            <Button onClick={() => setModal({ type: "create" })}>
              <Plus size={18} aria-hidden /> เพิ่มสิ่งของ
            </Button>
          )
        }
      />
      <QueryBoundary query={items}>
        {(data) => (
          <ItemTable
            items={data}
            onEdit={
              canManage ? (item) => setModal({ type: "edit", item }) : undefined
            }
            onEditPrices={
              canManage
                ? (item) => setModal({ type: "prices", item })
                : undefined
            }
          />
        )}
      </QueryBoundary>
      {modal?.type === "create" && <ItemFormModal onClose={close} />}
      {modal?.type === "edit" && (
        <ItemFormModal item={modal.item} onClose={close} />
      )}
      {modal?.type === "prices" && (
        <VariantPriceModal item={modal.item} onClose={close} />
      )}
    </>
  );
};

export default WelfareItemSettings;
