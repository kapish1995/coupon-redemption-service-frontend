
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus, Search, ArrowUpRight, Ticket, Users, ReceiptText, RotateCcw, Save, Pause, Play, Trash2, Eye } from "lucide-react";
import { api, unwrap, getErrorMessage } from "../api/client.js";
import { Alert, Button, DataTable, Empty, Field, Loading, PageTitle, Pagination, Status, BackLink } from "../components/Common.jsx";
import { dateInputIST, dateTime, discountLabel, money, toISOStringFromIST } from "../utils/format.js";
import { fetchAdminList, fetchCoupon, fetchCustomer, fetchAdminRedemption } from "../services/adminService.js";

function useList(path, filters) {
  const query = useQuery({
    queryKey: ["admin-list", path, filters],
    queryFn: () => fetchAdminList(path, filters),
  });
  return {
    ...(query.data || { items: [], page: 1, pageSize: 20, total: 0 }),
    loading: query.isPending,
    error: query.error ? getErrorMessage(query.error) : "",
    reload: query.refetch,
  };
}



export function AdminRedemptionList() {
  const [page,setPage]=useState(1);const [status,setStatus]=useState("");const [customerId,setCustomerId]=useState("");const [couponId,setCouponId]=useState("");
  const data=useList("/admin/redemptions",{page,pageSize:20,status:status||undefined,customerId:customerId||undefined,couponId:couponId||undefined});
  return <><PageTitle eyebrow="REDEMPTION OPERATIONS" title="Redemptions" description="Review all customer redemption records and reversal status."/>
    <div className="filter-bar"><select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option>Successful</option><option>Reversed</option></select><input className="filter-input" placeholder="Customer ID (24 characters)" value={customerId} onChange={e=>{setCustomerId(e.target.value);setPage(1)}} maxLength={24}/><input className="filter-input" placeholder="Coupon ID (24 characters)" value={couponId} onChange={e=>{setCouponId(e.target.value);setPage(1)}} maxLength={24}/></div>
    {data.error&&<Alert>{data.error}</Alert>}{data.loading?<Loading/>:<><DataTable rows={data.items} columns={[
      {key:"coupon",label:"Coupon",render:r=><b>{r.couponCodeSnapshot||r.couponId?.code||"Ã¢â‚¬â€"}</b>},
      {key:"customer",label:"Customer",render:r=><span>{r.customerId?.name||"Ã¢â‚¬â€"}<small className="cell-sub">{r.customerId?.email||""}</small></span>},
      {key:"orderReference",label:"Order reference"},
      {key:"discountAmountPaise",label:"Discount",render:r=>money(r.discountAmountPaise)},
      {key:"status",label:"Status",render:r=><Status value={r.status}/>},
      {key:"redeemedAt",label:"Redeemed",render:r=>dateTime(r.redeemedAt)},
      {key:"open",label:"",render:r=><Link className="icon-btn" to={`/admin/redemptions/${r._id}`}><Eye size={16}/></Link>}
    ]}/><Pagination page={page} pageSize={data.pageSize||20} total={data.total} onPage={setPage}/></>}
  </>;
}

