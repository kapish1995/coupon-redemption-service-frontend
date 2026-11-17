import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import { Loading } from "./components/Common.jsx";
import { AdminHome } from "./pages/AdminHome.jsx";
import { CouponList } from "./pages/CouponList.jsx";
import { CouponCreate } from "./pages/CouponCreate.jsx";
import { CouponDetail } from "./pages/CouponDetail.jsx";
import { CustomerList } from "./pages/CustomerList.jsx";
import { CustomerCreate } from "./pages/CustomerCreate.jsx";
import { CustomerDetail } from "./pages/CustomerDetail.jsx";
import { AdminRedemptionList } from "./pages/AdminRedemptionList.jsx";
import { AdminRedemptionDetail } from "./pages/AdminRedemptionDetail.jsx";
import { CustomerRedeem } from "./pages/CustomerRedeem.jsx";
import { CustomerHistory } from "./pages/CustomerHistory.jsx";
import { CustomerRedemptionDetail } from "./pages/CustomerRedemptionDetail.jsx";

function Protected({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading/>;
  if (!user) return <Navigate to="/login" replace state={{from:location.pathname}}/>;
  if (role && user.role !== role) return <Navigate to={user.role === "Admin" ? "/admin/home" : "/customer/redeem"} replace/>;
  return <Outlet/>;
}
function PublicOnly() {
  const {user,loading}=useAuth();
  if(loading)return <Loading/>;
  if(user)return <Navigate to={user.role==="Admin"?"/admin/home":"/customer/redeem"} replace/>;
  return <Login/>;
}
export default function App() {
  return <Routes>
    <Route path="/login" element={<PublicOnly/>}/>
    <Route element={<Protected role="Admin"/>}><Route element={<Layout/>}>
      <Route path="/admin/home" element={<AdminHome/>}/>
      <Route path="/admin/coupons" element={<CouponList/>}/>
      <Route path="/admin/coupons/new" element={<CouponCreate/>}/>
      <Route path="/admin/coupons/:couponId" element={<CouponDetail/>}/>
      <Route path="/admin/users" element={<CustomerList/>}/>
      <Route path="/admin/users/new" element={<CustomerCreate/>}/>
      <Route path="/admin/users/:userId" element={<CustomerDetail/>}/>
      <Route path="/admin/redemptions" element={<AdminRedemptionList/>}/>
      <Route path="/admin/redemptions/:redemptionId" element={<AdminRedemptionDetail/>}/>
    </Route></Route>
    <Route element={<Protected role="Customer"/>}><Route element={<Layout/>}>
      <Route path="/customer/redeem" element={<CustomerRedeem/>}/>
      <Route path="/customer/redemptions" element={<CustomerHistory/>}/>
      <Route path="/customer/redemptions/:redemptionId" element={<CustomerRedemptionDetail/>}/>
    </Route></Route>
    <Route path="/" element={<Navigate to="/login" replace/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
