import { useNavigate } from "react-router-dom";
import ExportForm from "./ExportForm";

export default function ExportAddPage() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Redirige vers la liste après succès
    navigate("/admin/exports");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Ajouter une Exportation</h2>
      <ExportForm onSuccess={handleSuccess} />
    </div>
  );
}
