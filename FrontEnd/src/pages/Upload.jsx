import DashboardLayout from "../layout/DashboardLayout.jsx";
import FileUpload from "../components/FileUpload.jsx";

const Upload = () => {
  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title">Upload Files</h1>
        <p className="page-subtitle">Upload up to 5 files per batch</p>
      </div>
      <FileUpload />
    </DashboardLayout>
  );
};

export default Upload;
