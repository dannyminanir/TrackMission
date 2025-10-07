import React from "react";
import CompanyHeader from "../Components/Admin/CompanyHeader";
import ContactPersonCard from "../Components/Admin/ContactPersonCard";
import { CommentsSection } from "../Components/Admin/CommentSection"; // ✅ Named import
import CompanyInformationCard from "../Components/Admin/CompanyInformationCard";
import AdminOperations from "../Components/Admin/AdminOperations";

const twTheme = (light: string, dark: string) => `${light} dark:${dark}`;

const AdminActions: React.FC = () => {
  // ✅ Provide required props to components
  const company = { /* mock company data */ name: "TechStart Inc." };
  const handleActionClick = (action: string) => console.log("Action clicked:", action);

  return (
    <main className={`min-h-screen ${twTheme("", "bg-gray-900")}`}>
      <div className="mt-5 w-[900px]">
        <CompanyHeader companyName="TechStart Inc." status="Pending Review" />
      </div>

      <div className="bg-white p-6 mt-5 rounded-lg shadow-md mx-5">
        <div className="flex mt-8">
          <CompanyInformationCard company={company} /> {/* ✅ pass required prop */}
          <ContactPersonCard />
        </div>

        <div className="flex justify-center mt-5">
          <AdminOperations onActionClick={handleActionClick} /> {/* ✅ pass required prop */}
        </div>

        <div className="mt-10">
          <CommentsSection /> {/* ✅ named import */}
        </div>
      </div>
    </main>
  );
};

export default AdminActions;
