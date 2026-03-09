import React, { useState, useEffect } from "react";
import Input from "../Input";
import Stepper from "../Stepper";
import DragDrop from "../DragDrop";
import { useAuth } from "../../context/AuthContext";
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFileImage,
  FaFileAlt,
  FaFile,
} from "react-icons/fa";
import { FaCheck } from "react-icons/fa6";
import { GrFormNextLink, GrNext } from "react-icons/gr";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// 🔹 file type icon helper
const getFileIcon = (fileName: string) => {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "pdf":
      return <FaFilePdf className="text-red-500 text-xl" />;
    case "doc":
    case "docx":
      return <FaFileWord className="text-blue-500 text-xl" />;
    case "xls":
    case "xlsx":
      return <FaFileExcel className="text-green-600 text-xl" />;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
      return <FaFileImage className="text-yellow-500 text-xl" />;
    case "txt":
      return <FaFileAlt className="text-gray-600 text-xl" />;
    default:
      return <FaFile className="text-gray-500 text-xl" />;
  }
};

const Details: React.FC = () => {
  const { user } = useAuth();
  
  // ✅ Form stat - Initialize with user data
  const [formData, setFormData] = useState({
    missionTitle: "",
    names: user?.fullName || "",
    position: user?.department || "",
    destination: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  // ✅ Update form when user data loads
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        names: user.fullName || "",
        position: user.department || "",
      }));
    }
  }, [user]);

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hasOngoingMission, setHasOngoingMission] = useState(false);
  const [ongoingMissionDetails, setOngoingMissionDetails] = useState<any>(null);

  const steps = ["Mission Details", "Attachments", "Submission"];
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Check for ongoing missions on component mount
  useEffect(() => {
    const checkOngoingMissions = async () => {
      try {
        const token = localStorage.getItem("token");
        
        if (!token) return;

        const response = await fetch(
          `${API_BASE_URL}/missions/employee`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();
        
        if (response.ok && data.data) {
          const now = new Date();
          
          // Check for ongoing missions (not completed or rejected) AND end date hasn't passed
          const ongoing = data.data.find((mission: any) => {
            const endDate = new Date(mission.endDate);
            const isNotCompleted = ["pending", "manager_approved", "financial_approved"].includes(mission.status);
            const isStillOngoing = endDate >= now; // Mission end date hasn't passed yet
            
            return isNotCompleted && isStillOngoing;
          });
          
          if (ongoing) {
            setHasOngoingMission(true);
            setOngoingMissionDetails(ongoing);
          }
        }
      } catch (error) {
        console.error("Error checking ongoing missions:", error);
      }
    };

    checkOngoingMissions();
  }, []);

  // ✅ Validation logic per step
  const validateStep = () => {
    let newErrors: { [key: string]: string } = {};
    if (currentStep === 0) {
      if (!formData.missionTitle) newErrors.missionTitle = "Mission title is required";
      if (!formData.names) newErrors.names = "Names are required";
      if (!formData.position) newErrors.position = "Position is required";
      if (!formData.destination) newErrors.destination = "Destination is required";
      if (!formData.startDate) newErrors.startDate = "Start date is required";
      if (!formData.endDate) newErrors.endDate = "End date is required";
      if (formData.startDate && formData.endDate) {
        if (new Date(formData.endDate) < new Date(formData.startDate)) {
          newErrors.endDate = "End date cannot be earlier than start date";
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => {
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("No token found. Please log in.");
        return;
      }

      const userId = localStorage.getItem("userId");
      if (!userId) {
        alert("No userId found. Please log in.");
        return;
      }

      const form = new FormData();
      form.append("userId", userId);
      form.append("missionTitle", formData.missionTitle);
      form.append("fullName", formData.names);
      form.append("jobPosition", formData.position);
      form.append("location", formData.destination);
      form.append("startDate", formData.startDate);
      form.append("endDate", formData.endDate);
      form.append("missionDescription", formData.description);
      form.append("missionDocument", "Primary mission");

      uploadedFiles.forEach((file) => {
        form.append("documents", file);
      });

      const response = await fetch(
        `${API_BASE_URL}/missions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: form,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit mission");
      }

      console.log("✅ Backend response:", data);
      setIsSubmitted(true);
    } catch (error: any) {
      console.error("❌ Submission error:", error.message);
      alert(error.message);
    }
    finally {
      setIsLoading(false);
    }
  };


  return (
    <>
      <div className="min-h-[600px] w-full bg-[#E6EAF5] max-w-5xl flex flex-col">
        <div className="flex flex-col p-4 bg-white rounded-md shadow-md">
          {/* Title */}
          <div className="w-full py-2 bg-gradient-to-l from-accent-10 rounded-md to-primaryColor-50">
            <h1 className="font-bold text-2xl text-center">Request a Work Mission</h1>
          </div>
          <p className="text-gray-700 text-center mt-2">
            Provide mission details, and supporting documents for approval.
          </p>

          {/* Ongoing Mission Warning */}
          {hasOngoingMission && ongoingMissionDetails && (
            <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    You have an ongoing mission
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>
                      <strong>Mission:</strong> {ongoingMissionDetails.missionTitle}
                    </p>
                    <p>
                      <strong>Status:</strong> {ongoingMissionDetails.status}
                    </p>
                    <p>
                      <strong>Location:</strong> {ongoingMissionDetails.location}
                    </p>
                    <p className="mt-2">
                      You must complete or cancel your current mission before requesting a new one.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper */}
          <Stepper steps={steps} currentStep={currentStep} />

          {/* Step content */}
          <div className="min-h-[450px] w-full bg-white rounded-md shadow mt-5">
            <div className="flex flex-col p-5 relative">
              {/* Overlay when there's an ongoing mission */}
              {hasOngoingMission && (
                <div className="absolute inset-0 bg-gray-100 bg-opacity-75 z-10 flex items-center justify-center rounded-md">
                  <div className="text-center p-6">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h3 className="mt-2 text-lg font-medium text-gray-900">Form Locked</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Complete your ongoing mission first
                    </p>
                  </div>
                </div>
              )}
              {/* Step 1 */}
              {currentStep === 0 && (
                <div className="flex flex-col w-full space-y-4">
                  <Input label="Mission Title" type="text" className="bg-gray-100" name="missionTitle" value={formData.missionTitle} onChange={handleChange} />
                  {errors.missionTitle && <span className="text-red-500 text-sm">{errors.missionTitle}</span>}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Input label="Names" className="bg-gray-200" type="text" name="names" value={formData.names} onChange={handleChange} readOnly />
                      {errors.names && <span className="text-red-500 text-sm">{errors.names}</span>}
                    </div>
                    <div>
                      <Input label="Title/Position"className="bg-gray-200" type="text" name="position" value={formData.position} onChange={handleChange} readOnly />
                      {errors.position && <span className="text-red-500 text-sm">{errors.position}</span>}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <Input label="Destination" type="text" className="bg-gray-100" name="destination" value={formData.destination} onChange={handleChange} />
                      {errors.destination && <span className="text-red-500 text-sm">{errors.destination}</span>}
                    </div>
                    <div>
                      <Input label="Start Date" type="date" className="bg-gray-100" name="startDate" value={formData.startDate} onChange={handleChange} />
                      {errors.startDate && <span className="text-red-500 text-sm">{errors.startDate}</span>}
                    </div>
                    <div>
                      <Input label="End Date" type="date" className="bg-gray-100" name="endDate" value={formData.endDate} onChange={handleChange} />
                      {errors.endDate && <span className="text-red-500 text-sm">{errors.endDate}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2 */}
              {currentStep === 1 && (
                <div className="grid grid-cols-2 gap-6 text-gray-700">
                  <div className="flex flex-col mt-6 space-y-4">
                    <Input label="Document Description" className="bg-gray-100" type="text" name="description" value={formData.description} onChange={handleChange} />
                    {errors.description && <span className="text-red-500 text-sm">{errors.description}</span>}
                    <div className="resize-y overflow-auto min-h-[150px] max-h-[400px] border-2 border-dashed border-gray-400 rounded-md">
                      <DragDrop onFileSelect={(files) => setUploadedFiles([...uploadedFiles, ...files])} />
                    </div>
                    {errors.files && <span className="text-red-500 text-sm">{errors.files}</span>}
                  </div>
                  <div className="mt-4 border rounded-md border-gray-300 space-y-2 p-2 h-[250px] overflow-y-auto">
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between underline p-2">
                        <div className="flex items-center gap-3">
                          {getFileIcon(file.name)}
                          <span>{file.name}</span>
                        </div>
                        <button onClick={() => setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))} className="text-red-500 hover:text-red-700 text-sm">
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3 */}
              {currentStep === 2 && (
                <div className="text-center mt-40 text-gray-700">
                  <h2 className="text-lg font-semibold mb-4">
                    All Set? Click Submit Request to send it for approval.
                  </h2>
                </div>
              )}

              {/* Navigation */}
              <div className="flex gap-6 justify-center">
                {currentStep > 0 && (
                  <button onClick={handleBack} className="px-4 py-2 rounded text-primaryColor-500 border-2 border-primaryColor-500 w-[200px]">
                    Back
                  </button>
                )}
                {currentStep < steps.length - 1 ? (
                  <button onClick={handleNext} className="px-4 flex py-2 items-center justify-center rounded text-white bg-accent-700 w-[200px]">
                    Next <GrFormNextLink size="25"/>
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className={`px-4 py-2 rounded w-[200px] border-2 ${isLoading
                        ? "bg-gray-400 text-white cursor-not-allowed"
                        : "text-accent-500 border-accent-500"
                      }`}
                  >
                    {isLoading ? "Submitting..." : "Submit"}
                  </button>

                )}
              </div>
            </div>
          </div>

          {/* ✅ Success Modal */}
          {isSubmitted && (
            <div className="fixed inset-0 flex items-center h-[600px] justify-center bg-black/60 bg-opacity-50 z-50">
              <div className="bg-white rounded-lg shadow-lg h-[600px]  max-w-md text-center relative">
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
                <div className="flex flex-col justify-center  items-center">
                  <div className="bg-accent-600 p-3 flex  justify-center  rounded-full">
                    <FaCheck size={50} className="text-white" />
                  </div>
                  <h1 className="text-2xl font-bold">Success</h1>
                  <p className="mt-4 text-gray-700">
                    Your mission request has been successfully submitted
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="mt-6 px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

    </>
  );
};

export default Details;
