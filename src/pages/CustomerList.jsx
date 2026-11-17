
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



export function CustomerList() {
  const [search,setSearch]=useState("");const [status,setStatus]=useState("");const [page,setPage]=useState(1);
  const data=useList("/admin/users",{search:search||undefined,status:status||undefined,page,pageSize:20});
  return <><PageTitle eyebrow="ACCOUNT MANAGEMENT" title="Customers" description="Create customer accounts and manage account access." action={<Link className="btn primary" to="/admin/users/new"><Plus size={16}/> Add customer</Link>}/>
    <div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search name or email" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div><select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select></div>
    {data.error&&<Alert>{data.error}</Alert>}{data.loading?<Loading/>:<><DataTable rows={data.items} columns={[
      {key:"name",label:"Customer",render:r=><div className="person-cell"><span className="avatar">{(r.name||"C").slice(0,1).toUpperCase()}</span><span><b>{r.name}</b><small>{r.email}</small></span></div>},
      {key:"status",label:"Status",render:r=><Status value={r.status}/>},
      {key:"createdAt",label:"Created",render:r=>dateTime(r.createdAt)},
      {key:"open",label:"",render:r=><Link className="icon-btn" to={`/admin/users/${r._id||r.id}`}><ArrowUpRight size={16}/></Link>}
    ]}/><Pagination page={page} pageSize={data.pageSize||20} total={data.total} onPage={setPage}/></>}
  </>;
}

