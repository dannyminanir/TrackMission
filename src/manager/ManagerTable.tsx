import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import LiveMap from "../Components/LocationTracker/LiveMap";
import LocationStatus from "../Components/LocationTracker/LocationStatus";
import { FaFileAlt, FaFilePdf, FaDownload, FaTimes } from "react-icons/fa";

const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/api\/?$/, "");

type MissionDocument = {
  id?: string;
  _id?: string;
  documentName?: string;
  fileName?: string;
  originalname?: string;
  filename?: string;
  name?: string;
  title?: string;
  documentUrl?: string;
  fileUrl?: string;
  url?: string;
  path?: string;
  filePath?: string;
  document?: string | Record<string, any>;
  file?: string | Record<string, any>;
  attachment?: string | Record<string, any>;
  attachmentUrl?: string;
  supportingFile?: string;
  supportingDocument?: string;
  invitationDocument?: string;
  invitationLetter?: string;
  mimeType?: string;
  mimetype?: string;
  contentType?: string;
  [key: string]: any;
};

type MissionPerson = {
  id?: string;
  _id?: string;
  fullName?: string;
  name?: string;
  username?: string;
  email?: string;
  jobPosition?: string;
  position?: string;
  role?: string;
  [key: string]: any;
};

type Mission = {
  id: string;
  _id?: string;
  missionName?: string;
  missionTitle?: string;
  title?: string;
  email?: string;
  employeeEmail?: string;
  userEmail?: string;
  status?: string;
  plan?: string;
  manager?: string | MissionPerson;
  managerName?: string;
  lastActivity?: string;
  description?: string;
  missionDescription?: string;
  purpose?: string;
  startDate?: string;
  endDate?: string;
  start_date?: string;
  end_date?: string;
  fromDate?: string;
  toDate?: string;
  location?: string;
  destination?: string;
  destinationName?: string;
  district?: string;
  province?: string;
  jobPosition?: string;
  position?: string;
  fullName?: string;
  employeeName?: string;
  name?: string;
  userId?: string | MissionPerson;
  employeeId?: string | MissionPerson;
  user?: MissionPerson | string;
  employee?: MissionPerson | string;
  createdBy?: MissionPerson | string;
  employeeDetails?: MissionPerson | string;
  requestedBy?: MissionPerson | string;
  requester?: MissionPerson | string;
  documents?: MissionDocument[] | string[];
  uploadedDocuments?: MissionDocument[] | string[];
  files?: MissionDocument[] | string[];
  attachments?: MissionDocument[] | string[];
  supportingDocuments?: MissionDocument[] | string[];
  missionDocuments?: MissionDocument[] | string[];
  mission_documents?: MissionDocument[] | string[];
  uploaded_documents?: MissionDocument[] | string[];
  docs?: MissionDocument[] | string[];
  uploads?: MissionDocument[] | string[];
  items?: MissionDocument[] | string[];
  rows?: MissionDocument[] | string[];
  results?: MissionDocument[] | string[];
  document?: MissionDocument | string;
  uploadedDocument?: MissionDocument | string;
  file?: MissionDocument | string;
  attachment?: MissionDocument | string;
  documentUrl?: string;
  fileUrl?: string;
  attachmentUrl?: string;
  supportingFile?: string;
  supportingDocument?: string;
  invitationDocument?: string;
  invitationLetter?: string;
  [key: string]: any;
};

type MissionTableProps = {
  data: Mission[];
};

const pickFirst = (...values: unknown[]) => {
  for (const value of values) {
    if (value === 0) return value;

    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed) return trimmed;
      continue;
    }

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return undefined;
};

const asObject = (value: unknown): Record<string, any> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, any>;
  }
  return null;
};

const getFirstObject = (...values: unknown[]) => {
  for (const value of values) {
    const obj = asObject(value);
    if (obj) return obj;
  }
  return null;
};

const extractResponseData = (payload: any): any => {
  if (!payload) return {};

  if (payload.data?.mission) return payload.data.mission;
  if (payload.data?.data) return payload.data.data;
  if (payload.mission) return payload.mission;
  if (payload.data?.documents || payload.data?.id || payload.data?.missionTitle) {
    return payload.data;
  }
  if (payload.documents || payload.id || payload.missionTitle) {
    return payload;
  }
  if (payload.data !== undefined) return payload.data;

  return payload;
};

const formatStatusLabel = (status?: string) => {
  if (!status) return "Unknown";

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const Badge = ({ status }: { status: string }) => {
  const normalized = (status || "").toLowerCase();

  const getColorClasses = (value: string) => {
    switch (value) {
      case "approved":
      case "approve":
      case "manager_approved":
      case "financial_approved":
        return "bg-green-100 text-green-600";
      case "pending":
      case "submitted":
      case "manager_pending":
        return "bg-yellow-100 text-yellow-600";
      case "inprogress":
      case "in_progress":
        return "bg-blue-100 text-blue-600";
      case "rejected":
      case "reject":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <span
      className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${getColorClasses(
        normalized
      )}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
};

const MissionTable: React.FC<MissionTableProps> = ({ data }) => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [trackingMission, setTrackingMission] = useState<Mission | null>(null);
  const [loadingMissionId, setLoadingMissionId] = useState<string | null>(null);

  useEffect(() => {
    setMissions(Array.isArray(data) ? data : []);
  }, [data]);

  const authConfig = () => {
    const token = localStorage.getItem("token");
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
  };

  const normalizeMission = (input: any, fallback?: Mission): Mission => {
    const source = extractResponseData(input) || {};

    return {
      ...(fallback || ({} as Mission)),
      ...source,
      id: String(
        pickFirst(source.id, source._id, fallback?.id, fallback?._id, "")
      ),
      documents:
        Array.isArray(source.documents) && source.documents.length > 0
          ? source.documents
          : Array.isArray(fallback?.documents)
          ? fallback.documents
          : [],
    };
  };

  const getEmployeeObject = (mission: Mission): MissionPerson | null => {
    return (
      (getFirstObject(
        mission.employee,
        mission.user,
        mission.createdBy,
        mission.employeeDetails,
        mission.requestedBy,
        mission.requester,
        mission.employeeId,
        mission.userId
      ) as MissionPerson | null) || null
    );
  };

  const getManagerName = (mission: Mission) =>
    String(
      pickFirst(
        typeof mission.manager === "string" ? mission.manager : undefined,
        asObject(mission.manager)?.fullName,
        asObject(mission.manager)?.name,
        mission.managerName,
        "—"
      )
    );

  const getWorkerId = (mission: Mission) =>
    String(
      pickFirst(
        getEmployeeObject(mission)?.id,
        getEmployeeObject(mission)?._id,
        typeof mission.employeeId === "string" ? mission.employeeId : undefined,
        typeof mission.userId === "string" ? mission.userId : undefined,
        mission.id
      )
    );

  const getEmployeeName = (mission: Mission) =>
    String(
      pickFirst(
        getEmployeeObject(mission)?.fullName,
        getEmployeeObject(mission)?.name,
        getEmployeeObject(mission)?.username,
        mission.employeeName,
        mission.fullName,
        mission.name,
        typeof mission.employee === "string" ? mission.employee : undefined,
        typeof mission.user === "string" ? mission.user : undefined,
        "—"
      )
    );

  const getEmployeeEmail = (mission: Mission) =>
    String(
      pickFirst(
        getEmployeeObject(mission)?.email,
        asObject(mission.employeeId)?.email,
        asObject(mission.userId)?.email,
        mission.employeeEmail,
        mission.userEmail,
        mission.email,
        "N/A"
      )
    );

  const getMissionTitle = (mission: Mission) =>
    String(
      pickFirst(mission.missionTitle, mission.missionName, mission.title, "—")
    );

  const getPosition = (mission: Mission) =>
    String(
      pickFirst(
        mission.position,
        mission.jobPosition,
        getEmployeeObject(mission)?.position,
        getEmployeeObject(mission)?.jobPosition,
        mission.plan,
        "—"
      )
    );

  const getLocation = (mission: Mission) =>
    String(
      pickFirst(
        mission.location,
        mission.destination,
        mission.destinationName,
        mission.district,
        mission.province,
        "—"
      )
    );

  const getDescription = (mission: Mission) =>
    String(
      pickFirst(
        mission.missionDescription,
        mission.description,
        mission.purpose,
        "No description provided"
      )
    );

  const getDuration = (mission: Mission) => {
    const startRaw = pickFirst(
      mission.startDate,
      mission.start_date,
      mission.fromDate
    );
    const endRaw = pickFirst(mission.endDate, mission.end_date, mission.toDate);

    const start = startRaw
      ? new Date(String(startRaw)).toLocaleDateString()
      : "—";
    const end = endRaw ? new Date(String(endRaw)).toLocaleDateString() : "—";

    return `${start} - ${end}`;
  };

  const getDocumentUrl = (
    doc: MissionDocument | string | null | undefined
  ): string | null => {
    if (!doc) return null;

    const nestedDocument = asObject(typeof doc === "string" ? null : doc.document);
    const nestedFile = asObject(typeof doc === "string" ? null : doc.file);
    const nestedAttachment = asObject(
      typeof doc === "string" ? null : doc.attachment
    );

    const rawUrl =
      typeof doc === "string"
        ? doc
        : pickFirst(
            doc.documentUrl,
            doc.fileUrl,
            doc.url,
            doc.path,
            doc.filePath,
            typeof doc.document === "string" ? doc.document : undefined,
            typeof doc.file === "string" ? doc.file : undefined,
            typeof doc.attachment === "string" ? doc.attachment : undefined,
            doc.attachmentUrl,
            doc.supportingFile,
            doc.supportingDocument,
            doc.invitationDocument,
            doc.invitationLetter,
            nestedDocument?.documentUrl,
            nestedDocument?.fileUrl,
            nestedDocument?.url,
            nestedDocument?.path,
            nestedDocument?.filePath,
            nestedFile?.documentUrl,
            nestedFile?.fileUrl,
            nestedFile?.url,
            nestedFile?.path,
            nestedFile?.filePath,
            nestedAttachment?.documentUrl,
            nestedAttachment?.fileUrl,
            nestedAttachment?.url,
            nestedAttachment?.path,
            nestedAttachment?.filePath
          );

    if (!rawUrl) return null;

    const raw = String(rawUrl).trim();
    if (!raw) return null;

    if (/^https?:\/\//i.test(raw) && !/\/api(\/|$)/i.test(raw)) {
      return raw;
    }

    const cleanPath = raw
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/^\/?api\//i, "")
      .replace(/^\/+/, "");

    if (!cleanPath) return null;

    if (cleanPath.startsWith("uploads/")) {
      return `${API_BASE_URL}/${cleanPath}`;
    }

    const fileName = cleanPath.split("/").filter(Boolean).pop();
    if (!fileName) return null;

    return `${API_BASE_URL}/uploads/${fileName}`;
  };

  const getFileName = (
    doc: MissionDocument | string | null | undefined,
    index: number
  ) => {
    if (!doc) return `Document ${index + 1}`;

    if (typeof doc === "string") {
      return doc.split("/").filter(Boolean).pop() || `Document ${index + 1}`;
    }

    const nestedDocument = asObject(doc.document);
    const nestedFile = asObject(doc.file);
    const nestedAttachment = asObject(doc.attachment);

    const directName = pickFirst(
      doc.documentName,
      doc.fileName,
      doc.originalname,
      doc.filename,
      doc.name,
      doc.title,
      nestedDocument?.documentName,
      nestedDocument?.fileName,
      nestedDocument?.originalname,
      nestedDocument?.filename,
      nestedDocument?.name,
      nestedDocument?.title,
      nestedFile?.documentName,
      nestedFile?.fileName,
      nestedFile?.originalname,
      nestedFile?.filename,
      nestedFile?.name,
      nestedFile?.title,
      nestedAttachment?.documentName,
      nestedAttachment?.fileName,
      nestedAttachment?.originalname,
      nestedAttachment?.filename,
      nestedAttachment?.name,
      nestedAttachment?.title
    );

    if (directName) return String(directName);

    const rawUrl = getDocumentUrl(doc);
    if (rawUrl) {
      const fileName = rawUrl.split("/").filter(Boolean).pop();
      if (fileName) return fileName;
    }

    return `Document ${index + 1}`;
  };

  const isPdfDocument = (
    doc: MissionDocument | string | null | undefined,
    index: number
  ) => {
    const fileName = getFileName(doc, index).toLowerCase();
    const url = (getDocumentUrl(doc) || "").toLowerCase();

    const mimeType =
      typeof doc === "string"
        ? ""
        : String(
            pickFirst(
              doc.mimeType,
              doc.mimetype,
              doc.contentType,
              asObject(doc.document)?.mimeType,
              asObject(doc.document)?.mimetype,
              asObject(doc.document)?.contentType,
              asObject(doc.file)?.mimeType,
              asObject(doc.file)?.mimetype,
              asObject(doc.file)?.contentType,
              asObject(doc.attachment)?.mimeType,
              asObject(doc.attachment)?.mimetype,
              asObject(doc.attachment)?.contentType,
              ""
            )
          ).toLowerCase();

    return (
      mimeType.includes("pdf") ||
      fileName.endsWith(".pdf") ||
      url.includes(".pdf")
    );
  };

  const hasDocumentFields = (value: Record<string, any>) => {
    return Boolean(
      pickFirst(
        value.documentUrl,
        value.fileUrl,
        value.url,
        value.path,
        value.filePath,
        typeof value.document === "string" ? value.document : undefined,
        typeof value.file === "string" ? value.file : undefined,
        typeof value.attachment === "string" ? value.attachment : undefined,
        value.attachmentUrl,
        value.supportingFile,
        value.supportingDocument,
        value.invitationDocument,
        value.invitationLetter,
        asObject(value.document)?.documentUrl,
        asObject(value.document)?.url,
        asObject(value.document)?.path,
        asObject(value.file)?.fileUrl,
        asObject(value.file)?.url,
        asObject(value.file)?.path,
        asObject(value.attachment)?.fileUrl,
        asObject(value.attachment)?.url,
        asObject(value.attachment)?.path
      )
    );
  };

  const extractDocsFromSource = (
    source: unknown
  ): Array<MissionDocument | string> => {
    if (source === undefined || source === null) return [];

    if (Array.isArray(source)) {
      return source.flatMap((item) => extractDocsFromSource(item));
    }

    if (typeof source === "string") {
      return [source];
    }

    const obj = asObject(source);
    if (!obj) return [];

    const collectionKeys = [
      "documents",
      "uploadedDocuments",
      "files",
      "attachments",
      "supportingDocuments",
      "missionDocuments",
      "mission_documents",
      "uploaded_documents",
      "docs",
      "uploads",
      "items",
      "rows",
      "results",
      "records",
    ];

    const collectedFromKeys = collectionKeys.flatMap((key) =>
      extractDocsFromSource(obj[key])
    );

    if (collectedFromKeys.length > 0) {
      return collectedFromKeys;
    }

    if (hasDocumentFields(obj)) {
      return [obj as MissionDocument];
    }

    return [];
  };

  const normalizeDocs = (
    docs: Array<MissionDocument | string>
  ): MissionDocument[] => {
    const mapped = docs
      .map((doc, index) => {
        if (typeof doc === "string") {
          return {
            id: `doc-${index}`,
            fileName: doc.split("/").pop(),
            documentUrl: doc,
          } as MissionDocument;
        }

        return {
          ...doc,
          documentUrl: getDocumentUrl(doc) || undefined,
        } as MissionDocument;
      })
      .filter((doc) => Boolean(getDocumentUrl(doc)));

    const seen = new Set<string>();

    return mapped.filter((doc, index) => {
      const key = `${getDocumentUrl(doc) || ""}-${getFileName(doc, index)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const getMissionDocuments = (mission: Mission): MissionDocument[] => {
    return normalizeDocs([
      ...extractDocsFromSource(mission?.documents),
      ...extractDocsFromSource((mission as any)?.mission?.documents),
      ...extractDocsFromSource((mission as any)?.data?.documents),
      ...extractDocsFromSource((mission as any)?.uploadedDocuments),
      ...extractDocsFromSource((mission as any)?.files),
      ...extractDocsFromSource((mission as any)?.attachments),
      ...extractDocsFromSource((mission as any)?.supportingDocuments),
      ...extractDocsFromSource((mission as any)?.missionDocuments),
      ...extractDocsFromSource((mission as any)?.mission_documents),
      ...extractDocsFromSource((mission as any)?.uploaded_documents),
      ...extractDocsFromSource((mission as any)?.docs),
      ...extractDocsFromSource((mission as any)?.uploads),
    ]);
  };

  const fetchEmployeeDetails = async (
    mission: Mission
  ): Promise<MissionPerson | null> => {
    const employeeId = pickFirst(
      getEmployeeObject(mission)?.id,
      getEmployeeObject(mission)?._id,
      typeof mission.employeeId === "string" ? mission.employeeId : undefined,
      typeof mission.userId === "string" ? mission.userId : undefined
    );

    if (!employeeId) return null;

    const endpoints = [
      `${RAW_API_BASE_URL}/users/${employeeId}`,
      `${RAW_API_BASE_URL}/employees/${employeeId}`,
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await axios.get(endpoint, authConfig());
        const payload = extractResponseData(response.data);
        const person = getFirstObject(payload, payload?.user, payload?.employee);
        if (person) return person as MissionPerson;
      } catch {
        continue;
      }
    }

    return null;
  };

  const fetchMissionDocuments = async (
    missionId: string
  ): Promise<MissionDocument[]> => {
    const endpoints = [
      `${RAW_API_BASE_URL}/missions/${missionId}`,
      `${RAW_API_BASE_URL}/missions/${missionId}/documents`,
      `${RAW_API_BASE_URL}/missions/${missionId}/files`,
      `${RAW_API_BASE_URL}/missions/${missionId}/attachments`,
      `${RAW_API_BASE_URL}/documents/mission/${missionId}`,
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await axios.get(endpoint, authConfig());
        const payload = response.data;

        const docs = normalizeDocs([
          ...extractDocsFromSource(payload?.data?.documents),
          ...extractDocsFromSource(payload?.data?.data?.documents),
          ...extractDocsFromSource(payload?.data?.mission?.documents),
          ...extractDocsFromSource(payload?.mission?.documents),
          ...extractDocsFromSource(payload?.documents),
          ...extractDocsFromSource(extractResponseData(payload)?.documents),
          ...extractDocsFromSource(extractResponseData(payload)),
        ]);

        if (docs.length > 0) {
          return docs;
        }
      } catch {
        continue;
      }
    }

    return [];
  };

  const openMissionDetails = async (mission: Mission) => {
    setLoadingMissionId(mission.id);

    try {
      let detailedMission: Mission = normalizeMission(mission, mission);

      try {
        const response = await axios.get(
          `${RAW_API_BASE_URL}/missions/${mission.id}`,
          authConfig()
        );

        const payload = response.data;
        const normalizedPayload = normalizeMission(payload, mission);

        detailedMission = {
          ...normalizedPayload,
          documents:
            Array.isArray((payload as any)?.data?.documents) &&
            (payload as any).data.documents.length > 0
              ? (payload as any).data.documents
              : Array.isArray((payload as any)?.data?.data?.documents) &&
                (payload as any).data.data.documents.length > 0
              ? (payload as any).data.data.documents
              : Array.isArray((payload as any)?.data?.mission?.documents) &&
                (payload as any).data.mission.documents.length > 0
              ? (payload as any).data.mission.documents
              : Array.isArray((payload as any)?.mission?.documents) &&
                (payload as any).mission.documents.length > 0
              ? (payload as any).mission.documents
              : Array.isArray((payload as any)?.documents) &&
                (payload as any).documents.length > 0
              ? (payload as any).documents
              : Array.isArray(mission?.documents)
              ? mission.documents
              : [],
        };
      } catch {
        detailedMission = {
          ...mission,
          documents: Array.isArray(mission?.documents) ? mission.documents : [],
        };
      }

      if (getEmployeeEmail(detailedMission) === "N/A") {
        const employeeDetails = await fetchEmployeeDetails(detailedMission);

        if (employeeDetails) {
          detailedMission = {
            ...detailedMission,
            employee: asObject(detailedMission.employee) || employeeDetails,
            user: asObject(detailedMission.user) || employeeDetails,
            employeeEmail: employeeDetails.email || detailedMission.employeeEmail,
            email: detailedMission.email || employeeDetails.email,
          };
        }
      }

      if (getMissionDocuments(detailedMission).length === 0) {
        const fetchedDocs = await fetchMissionDocuments(detailedMission.id);

        if (fetchedDocs.length > 0) {
          detailedMission = {
            ...detailedMission,
            documents: fetchedDocs,
          };
        }
      }

      setSelectedMission(detailedMission);
    } catch (error) {
      console.error("Error fetching mission details:", error);
      setSelectedMission(mission);
    } finally {
      setLoadingMissionId(null);
    }
  };

  const selectedMissionDocuments = useMemo(
    () => (selectedMission ? getMissionDocuments(selectedMission) : []),
    [selectedMission]
  );

  const downloadAllDocuments = (mission: Mission) => {
    const docs = getMissionDocuments(mission);

    docs.forEach((doc, index) => {
      const url = getDocumentUrl(doc);
      if (!url) return;

      setTimeout(() => {
        window.open(url, "_blank");
      }, index * 250);
    });
  };

  const canReviewMission = (status?: string) => {
    const normalized = (status || "").toLowerCase();
    return ["pending", "submitted", "manager_pending"].includes(normalized);
  };

  const updateStatus = async (
    missionId: string,
    action: "Approve" | "Reject",
    comment?: string
  ) => {
    try {
      await axios.post(
        `${RAW_API_BASE_URL}/actions/create`,
        {
          missionId,
          action,
          comment: comment || `${action}d by manager`,
        },
        authConfig()
      );

      const normalizedStatus =
        action === "Approve" ? "manager_approved" : "rejected";

      setMissions((prev) =>
        prev.map((mission) =>
          mission.id === missionId
            ? { ...mission, status: normalizedStatus }
            : mission
        )
      );

      setSelectedMission((prev) =>
        prev && prev.id === missionId
          ? { ...prev, status: normalizedStatus }
          : prev
      );

      setShowCommentModal(false);
      setCommentText("");

      if (action === "Approve") {
        setSelectedMission(null);
      }
    } catch (error) {
      console.error("Error updating mission status:", error);
      alert("Failed to update mission status");
    }
  };

  const handleApprove = (missionId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this mission?"
    );

    if (confirmed) {
      updateStatus(missionId, "Approve");
    }
  };

  const handleReject = (mission: Mission) => {
    setSelectedMission(mission);
    setShowCommentModal(true);
  };

  const handleDelete = async (missionId: string) => {
    if (!window.confirm("Are you sure you want to delete this mission?")) return;

    try {
      await axios.delete(`${RAW_API_BASE_URL}/missions/${missionId}`, authConfig());

      setMissions((prev) => prev.filter((mission) => mission.id !== missionId));

      if (selectedMission?.id === missionId) {
        setSelectedMission(null);
      }

      alert("Mission deleted successfully ✅");
    } catch (error) {
      console.error("Error deleting mission:", error);
      alert("Failed to delete mission. Please try again.");
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-xl bg-white shadow-lg">
      <div className="grid grid-cols-8 gap-4 bg-gray-50 p-4 text-sm font-semibold text-gray-600">
        <div>Mission Title</div>
        <div>Status</div>
        <div>Job Position</div>
        <div>Manager</div>
        <div>Last Activity</div>
        <div>Actions</div>
        <div>Track</div>
        <div>Location Status</div>
      </div>

      {missions.length > 0 ? (
        missions.map((mission) => (
          <div
            key={mission.id}
            className="grid grid-cols-8 items-center gap-4 border-b border-gray-200 p-4 text-sm last:border-b-0"
          >
            <div className="font-semibold text-gray-800">
              {getMissionTitle(mission)}
            </div>

            <div>
              <Badge status={mission.status || "unknown"} />
            </div>

            <div className="text-gray-700">{getPosition(mission)}</div>

            <div className="text-gray-700">{getManagerName(mission)}</div>

            <div className="text-gray-700">{mission.lastActivity || "—"}</div>

            <div className="flex justify-center gap-2">
              <button
                onClick={() => openMissionDetails(mission)}
                disabled={loadingMissionId === mission.id}
                className="rounded bg-blue-500 px-2 py-1 text-xs text-white hover:bg-blue-600 disabled:opacity-60"
              >
                {loadingMissionId === mission.id ? "Loading..." : "View"}
              </button>

              <button
                onClick={() => handleDelete(mission.id)}
                className="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setTrackingMission(mission)}
                className="flex items-center gap-1 rounded bg-green-500 px-2 py-1 text-xs text-white hover:bg-green-600"
              >
                📍 Track
              </button>
            </div>

            <div className="flex justify-center">
              <LocationStatus
                workerId={getWorkerId(mission)}
                missionId={mission.id}
              />
            </div>
          </div>
        ))
      ) : (
        <div className="py-6 text-center italic text-gray-500">
          No missions found
        </div>
      )}

      {selectedMission && !showCommentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
            <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold tracking-wide md:text-2xl">
                    Mission Details - {getMissionTitle(selectedMission)}
                  </h2>
                  <p className="mt-1 text-sm text-blue-100">
                    Review mission information before taking action.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {selectedMissionDocuments.length > 0 && (
                    <button
                      onClick={() => downloadAllDocuments(selectedMission)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
                    >
                      <FaDownload />
                      Download All
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedMission(null)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  >
                    <FaTimes />
                  </button>
                </div>
              </div>
            </div>

            <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Employee
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {getEmployeeName(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </p>
                  <p className="break-all text-sm font-semibold text-slate-800">
                    {getEmployeeEmail(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Position
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {getPosition(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {getLocation(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {formatStatusLabel(selectedMission.status)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Description
                  </p>
                  <p className="text-sm leading-6 text-slate-800">
                    {getDescription(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Duration
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {getDuration(selectedMission)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <FaFileAlt />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Uploaded Documents
                      </p>
                      <p className="text-xs text-slate-500">
                        Mission supporting files
                      </p>
                    </div>
                  </div>

                  {selectedMissionDocuments.length > 0 ? (
                    <div className="space-y-3">
                      {selectedMissionDocuments.map((doc, index) => {
                        const documentUrl = getDocumentUrl(doc);
                        const isPdf = isPdfDocument(doc, index);

                        return (
                          <div
                            key={doc.id || doc._id || index}
                            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                                {isPdf ? <FaFilePdf /> : <FaFileAlt />}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {getFileName(doc, index)}
                                </p>
                                <p className="text-xs text-slate-400">
                                  File uploaded during mission creation
                                </p>
                              </div>
                            </div>

                            {documentUrl ? (
                              <a
                                href={documentUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs text-white hover:bg-blue-700"
                              >
                                <FaDownload />
                                Open Document
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400">
                                No file link
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-400">
                      No uploaded document found for this mission.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              {canReviewMission(selectedMission.status) ? (
                <>
                  <button
                    onClick={() => handleApprove(selectedMission.id)}
                    className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => handleReject(selectedMission)}
                    className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
                  >
                    Reject
                  </button>
                </>
              ) : (
                <span className="text-sm font-medium text-slate-500">
                  Already Reviewed
                </span>
              )}

              <button
                onClick={() => setSelectedMission(null)}
                className="rounded-xl bg-slate-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {trackingMission && (
        <LiveMap
          workerId={getWorkerId(trackingMission)}
          workerName={getEmployeeName(trackingMission)}
          onClose={() => setTrackingMission(null)}
        />
      )}

      {showCommentModal && selectedMission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="mb-3 text-lg font-semibold text-gray-800">
              Add Rejection Comment
            </h3>

            <textarea
              className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
              rows={4}
              placeholder="Please provide a reason for rejection..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />

            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCommentModal(false);
                  setCommentText("");
                }}
                className="rounded-xl bg-gray-100 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200"
              >
                Cancel
              </button>

              <button
                disabled={!commentText.trim()}
                onClick={() =>
                  updateStatus(selectedMission.id, "Reject", commentText)
                }
                className={`rounded-xl px-4 py-2 text-sm text-white ${
                  commentText.trim()
                    ? "bg-red-500 hover:bg-red-600"
                    : "cursor-not-allowed bg-red-300"
                }`}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MissionTable;