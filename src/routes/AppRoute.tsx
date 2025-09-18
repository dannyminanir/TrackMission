import { Route, Routes} from "react-router-dom";
import Login from "../pages/Login";
import LandingPage from "../pages/LandingPage";
import EmployeeDashboard from "../pages/EmployeeDashboard";
import MissionForm from "../pages/MissionForm";
import Profile from "../employeeDashboard/Settings/Profile";
import Password from "../employeeDashboard/Settings/Password";
import Notification from "../employeeDashboard/Settings/Notification";
import MissionExpenses from "../expenseLogging/MissionExpenses";
import UpdatePassword from "../forgetPassword/UpdatePassword";
import RecoverPassword from "../forgetPassword/RecoverPassword";



const AppRoute = () => {


  return (
    <>

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/employee" element={<EmployeeDashboard />} /> 
        <Route path="/mission" element={<MissionForm />} /> 
        <Route path="/details" element={<Profile/>} />
        <Route path="/password" element={<Password/>} />
        <Route path="/notifications" element={<Notification/>} />
        <Route path="/missions/history" element={<MissionExpenses/>}/>
        <Route path="/forgot-password" element={<RecoverPassword/>}/>
        <Route path="/reset-password/:token" element={<UpdatePassword />} />
      </Routes>
    </>
  );
};

export default AppRoute;
