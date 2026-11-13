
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

export function AdminHome() {
  const cards = [
    {to:"/admin/coupons", title:"Coupon management", text:"Create, review and manage coupon lifecycle.", icon:Ticket, action:"Manage coupons"},
    {to:"/admin/users", title:"Customer accounts", text:"Provision customer accounts and manage access.", icon:Users, action:"Manage customers"},
    {to:"/admin/redemptions", title:"Redemption records", text:"Review redemption history and eligible reversals.", icon:ReceiptText, action:"View redemptions"},
  ];
  return <><PageTitle eyebrow="ADMIN WORKSPACE" title="Overview" description="Manage StyleKart coupons, customer access and redemption records."/>
    <div className="notice"><span className="notice-dot"/> Your workspace is ready. Select an area below to get started.</div>
    <div className="feature-grid">{cards.map(({to,title,text,icon:Icon,action})=><Link className="feature-card" to={to} key={to}><div className="feature-icon"><Icon size={21}/></div><h3>{title}</h3><p>{text}</p><span>{action}<ArrowUpRight size={15}/></span></Link>)}</div>
    <div className="info-strip"><b>Operational note</b><span>No analytics endpoint is defined in the current SRS. This overview intentionally links to supported management screens rather than displaying fabricated metrics.</span></div>
  </>;
}

export function CouponList() {
  const [search,setSearch]=useState(""); const [status,setStatus]=useState(""); const [page,setPage]=useState(1);
  const data=useList("/admin/coupons",{search:search||undefined,status:status||undefined,page,pageSize:20});
  return <><PageTitle eyebrow="CATALOGUE" title="Coupons" description="Search and manage promotional coupons." action={<Link className="btn primary" to="/admin/coupons/new"><Plus size={16}/> Create coupon</Link>}/>
    <div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search coupon code" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></div><select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option>Active</option><option>Paused</option><option>Deleted</option></select></div>
    {data.error&&<Alert>{data.error}</Alert>}{data.loading?<Loading/>:<><DataTable rows={data.items} columns={[
      {key:"code",label:"Coupon code",render:r=><Link className="table-link" to={`/admin/coupons/${r._id||r.id}`}>{r.code}</Link>},
      {key:"discount",label:"Discount",render:r=><b>{discountLabel(r.discountType,r.discountValue)}</b>},
      {key:"usage",label:"Usage",render:r=><span>{r.activeRedemptionCount} <span className="muted">/ {r.totalUsageLimit}</span></span>},
      {key:"validUntil",label:"Valid until",render:r=>dateTime(r.validUntil)},
      {key:"status",label:"Status",render:r=><Status value={r.status}/>},
      {key:"open",label:"",render:r=><Link className="icon-btn" to={`/admin/coupons/${r._id||r.id}`} aria-label="Open coupon"><ArrowUpRight size={16}/></Link>}
    ]}/><Pagination page={page} pageSize={data.pageSize||20} total={data.total} onPage={setPage}/></>}
  </>;
}

function CouponForm({initial,onSubmit,busy,error,submitLabel}) {
  const identityLocked =
    Boolean(initial.id) && Number(initial.activeRedemptionCount) > 0;

  const formik = useFormik({
    initialValues: initial,
    enableReinitialize: true,
    validationSchema: Yup.object({
      code: Yup.string()
        .matches(/^[A-Z0-9_-]+$/, "Use only uppercase letters, numbers, hyphens or underscores.")
        .min(2, "Coupon code must be at least 2 characters.")
        .max(40, "Coupon code cannot exceed 40 characters.")
        .required("Coupon code is required."),
      discountType: Yup.string()
        .oneOf(["Percentage", "Fixed"])
        .required("Discount type is required."),
      discountValue: Yup.number()
        .typeError("Enter a valid discount value.")
        .when("discountType", {
          is: "Percentage",
          then: schema => schema.integer("Percentage must be a whole number.").min(1, "Minimum percentage is 1.").max(99, "Maximum percentage is 99.").required("Discount value is required."),
          otherwise: schema => schema.moreThan(0, "Discount value must be greater than 0.").required("Discount value is required.")
        }),
      totalUsageLimit: Yup.number()
        .typeError("Enter a valid total usage limit.")
        .integer("Total usage limit must be a whole number.")
        .min(1, "Total usage limit must be at least 1.")
        .required("Total usage limit is required."),
      perCustomerUsageLimit: Yup.number()
        .typeError("Enter a valid per-customer usage limit.")
        .integer("Per-customer usage limit must be a whole number.")
        .min(1, "Per-customer usage limit must be at least 1.")
        .required("Per-customer usage limit is required."),
      validFrom: Yup.string().required("Valid from date is required."),
      validUntil: Yup.string().required("Valid until date is required."),
      description: Yup.string().max(500, "Description cannot exceed 500 characters.")
    }),
    onSubmit: values => onSubmit(values)
  });

  const set = (key, value) => formik.setFieldValue(key, value);

  return <form className="form-card" onSubmit={formik.handleSubmit} noValidate>
    <Alert>{error}</Alert>
    <div className="form-grid">
      <Field label="Coupon code" error={formik.touched.code && formik.errors.code}>
        <input name="code" value={formik.values.code||""} onChange={e=>set("code",e.target.value.toUpperCase())} onBlur={formik.handleBlur} required minLength={2} maxLength={40} pattern="[A-Z0-9_-]+" disabled={identityLocked}/>
      </Field>
      <Field label="Discount type" error={formik.touched.discountType && formik.errors.discountType}>
        <select name="discountType" value={formik.values.discountType||"Percentage"} onChange={formik.handleChange} onBlur={formik.handleBlur} disabled={identityLocked}><option>Percentage</option><option>Fixed</option></select>
      </Field>
      <Field label={formik.values.discountType==="Fixed"?"Discount value (INR)":"Discount value (%)"} hint={formik.values.discountType==="Fixed"?"Enter INR, up to 2 decimal places. Example: 150.50":"Whole number from 1 to 99."} error={formik.touched.discountValue && formik.errors.discountValue}>
        <input name="discountValue" type="number" min={formik.values.discountType==="Fixed"?"0.01":"1"} max={formik.values.discountType==="Percentage"?"99":undefined} step={formik.values.discountType==="Fixed"?"0.01":"1"} value={formik.values.discountValue??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required disabled={identityLocked}/>
      </Field>
      <Field label="Total usage limit" error={formik.touched.totalUsageLimit && formik.errors.totalUsageLimit}>
        <input name="totalUsageLimit" type="number" min="1" step="1" value={formik.values.totalUsageLimit??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Per-customer usage limit" error={formik.touched.perCustomerUsageLimit && formik.errors.perCustomerUsageLimit}>
        <input name="perCustomerUsageLimit" type="number" min="1" step="1" value={formik.values.perCustomerUsageLimit??""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Valid from (IST)" hint="The service evaluates the supplied timestamp." error={formik.touched.validFrom && formik.errors.validFrom}>
        <input name="validFrom" type="datetime-local" value={formik.values.validFrom||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required disabled={identityLocked}/>
      </Field>
      <Field label="Valid until (IST)" error={formik.touched.validUntil && formik.errors.validUntil}>
        <input name="validUntil" type="datetime-local" value={formik.values.validUntil||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <Field label="Description" className="full-field" error={formik.touched.description && formik.errors.description}>
        <textarea name="description" rows="3" maxLength="500" value={formik.values.description||""} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder="Optional description"/>
      </Field>
    </div>
    <div className="form-actions"><Button type="submit" loading={busy}><Save size={16}/>{submitLabel}</Button></div>
  </form>;
}

export function CouponCreate() {
  const queryClient=useQueryClient(); const nav=useNavigate(); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const local=dateInputIST(new Date());
  const [initial]=useState({code:"",discountType:"Percentage",discountValue:"",validFrom:local,validUntil:"",totalUsageLimit:"100",perCustomerUsageLimit:"1",description:""});
  const submit=async f=>{setBusy(true);setError("");try{await api.post("/admin/coupons",{...f,discountValue:f.discountValue,validFrom:toISOStringFromIST(f.validFrom),validUntil:toISOStringFromIST(f.validUntil),totalUsageLimit:Number(f.totalUsageLimit),perCustomerUsageLimit:Number(f.perCustomerUsageLimit)});await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});nav("/admin/coupons")}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  return <><BackLink to="/admin/coupons"/><PageTitle eyebrow="COUPON MANAGEMENT" title="Create coupon" description="Configure discount rules, validity and usage limits."/><CouponForm initial={initial} onSubmit={submit} busy={busy} error={error} submitLabel="Create coupon"/></>;
}

export function CouponDetail() {
  const {couponId}=useParams(); const queryClient=useQueryClient(); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
  const couponQuery=useQuery({queryKey:["admin-coupon",couponId],queryFn:()=>fetchCoupon(couponId),enabled:Boolean(couponId)});
  const coupon=couponQuery.data; const loading=couponQuery.isPending;
  if(couponQuery.error && !error) { /* query error is rendered below */ }
  const action=async(kind)=>{if(kind==="delete"&&!window.confirm("Mark this coupon as Deleted? The history will be retained."))return;setBusy(true);setError("");setNotice("");try{if(kind==="pause")await api.post(`/admin/coupons/${couponId}/pause`);if(kind==="resume")await api.post(`/admin/coupons/${couponId}/resume`);if(kind==="delete")await api.delete(`/admin/coupons/${couponId}`);setNotice("Coupon updated successfully.");await queryClient.invalidateQueries({queryKey:["admin-coupon",couponId]});await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  const save=async f=>{setBusy(true);setError("");setNotice("");try{const payload = {
        code: f.code,
        description: f.description,
        discountType: f.discountType,
        discountValue: f.discountValue,
        validFrom: toISOStringFromIST(f.validFrom),
        validUntil: toISOStringFromIST(f.validUntil),
        totalUsageLimit: Number(f.totalUsageLimit),
        perCustomerUsageLimit: Number(f.perCustomerUsageLimit),
      };const d=unwrap(await api.patch(`/admin/coupons/${couponId}`,payload));queryClient.setQueryData(["admin-coupon",couponId],d.coupon);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});setNotice("Coupon changes saved.")}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  if(loading)return <Loading/>;if((error||couponQuery.error)&&!coupon)return <Alert>{error||getErrorMessage(couponQuery.error)}</Alert>;if(!coupon)return <Empty title="Coupon not found"/>;
  const initial={id:coupon.id,activeRedemptionCount:coupon.activeRedemptionCount,code:coupon.code,discountType:coupon.discountType,discountValue:coupon.discountValue,validFrom:dateInputIST(coupon.validFrom),validUntil:dateInputIST(coupon.validUntil),totalUsageLimit:coupon.totalUsageLimit,perCustomerUsageLimit:coupon.perCustomerUsageLimit,description:coupon.description||""};
  return <><BackLink to="/admin/coupons"/><PageTitle eyebrow="COUPON DETAILS" title={coupon.code} description="Review lifecycle, usage and permitted configuration." action={<Status value={coupon.status}/>}/>
    <Alert type="success">{notice}</Alert><div className="detail-stats"><div><small>Discount</small><b>{discountLabel(coupon.discountType,coupon.discountValue)}</b></div><div><small>Active redemptions</small><b>{coupon.activeRedemptionCount} / {coupon.totalUsageLimit}</b></div><div><small>Per-customer limit</small><b>{coupon.perCustomerUsageLimit}</b></div><div><small>Valid until</small><b>{dateTime(coupon.validUntil)}</b></div></div>
    <div className="section-heading"><div><h2>Editable settings</h2><p>Coupon code, discount type, discount value and valid-from date can be edited only before the first active successful redemption.</p></div></div>
    <CouponForm key={coupon.updatedAt||coupon.id} initial={initial} onSubmit={save} busy={busy} error={error} submitLabel="Save changes"/>
    <div className="danger-zone"><div><b>Coupon lifecycle</b><p>Lifecycle actions are recorded by the backend. Deleted coupons are retained and cannot be restored.</p></div><div className="action-row">{coupon.status==="Active"&&<Button variant="secondary" disabled={busy} onClick={()=>action("pause")}><Pause size={15}/> Pause</Button>}{coupon.status==="Paused"&&<Button variant="secondary" disabled={busy} onClick={()=>action("resume")}><Play size={15}/> Resume</Button>}{coupon.status!=="Deleted"&&<Button variant="danger" disabled={busy} onClick={()=>action("delete")}><Trash2 size={15}/> Delete</Button>}</div></div>
  </>;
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

export function CustomerCreate() {
  const queryClient=useQueryClient(); const nav=useNavigate();const [busy,setBusy]=useState(false);const [error,setError]=useState("");

  const formik=useFormik({
    initialValues:{name:"",email:"",password:""},
    validationSchema:Yup.object({
      name:Yup.string().min(2,"Name must be at least 2 characters.").max(100,"Name cannot exceed 100 characters.").required("Full name is required."),
      email:Yup.string().email("Enter a valid email address.").max(254,"Email cannot exceed 254 characters.").required("Email address is required."),
      password:Yup.string().min(8,"Password must be at least 8 characters.").max(128,"Password cannot exceed 128 characters.").required("Password is required.")
    }),
    onSubmit:async values=>{
      setBusy(true);setError("");
      try{await api.post("/admin/users",values);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/users"]});nav("/admin/users")}
      catch(err){setError(getErrorMessage(err))}
      finally{setBusy(false)}
    }
  });

  return <><BackLink to="/admin/users"/><PageTitle eyebrow="ACCOUNT MANAGEMENT" title="Add customer" description="Create a Customer account. The backend assigns the Customer role automatically."/>
    <form className="form-card narrow-form" onSubmit={formik.handleSubmit} noValidate>
      <Alert>{error}</Alert>
      <Field label="Full name" error={formik.touched.name&&formik.errors.name}>
        <input name="name" value={formik.values.name} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={2} maxLength={100}/>
      </Field>
      <Field label="Email address" error={formik.touched.email&&formik.errors.email}>
        <input name="email" type="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} required maxLength={254}/>
      </Field>
      <Field label="Temporary password" hint="8–128 characters. Share credentials securely outside this application." error={formik.touched.password&&formik.errors.password}>
        <input name="password" type="password" value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={8} maxLength={128}/>
      </Field>
      <div className="form-actions"><Button type="submit" loading={busy}><Plus size={16}/> Create customer</Button></div>
    </form>
  </>;
}

export function CustomerDetail() {
  const {userId}=useParams();const queryClient=useQueryClient();const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const userQuery=useQuery({queryKey:["admin-customer",userId],queryFn:()=>fetchCustomer(userId),enabled:Boolean(userId)});
  const user=userQuery.data;const loading=userQuery.isPending;

  const formik=useFormik({
    enableReinitialize:true,
    initialValues:{name:user?.name||"",status:user?.status||"Active"},
    validationSchema:Yup.object({
      name:Yup.string().min(2,"Name must be at least 2 characters.").max(100,"Name cannot exceed 100 characters.").required("Full name is required."),
      status:Yup.string().oneOf(["Active","Inactive"]).required("Account status is required.")
    }),
    onSubmit:async values=>{
      setBusy(true);setError("");setNotice("");
      try{const d=unwrap(await api.patch(`/admin/users/${userId}`,{name:values.name,status:values.status}));queryClient.setQueryData(["admin-customer",userId],d.user);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/users"]});setNotice("Customer account updated.")}
      catch(e){setError(getErrorMessage(e))}
      finally{setBusy(false)}
    }
  });

  if(loading)return <Loading/>;if(!user)return <Alert>{error||(userQuery.error?getErrorMessage(userQuery.error):"Customer not found")}</Alert>;
  return <><BackLink to="/admin/users"/><PageTitle eyebrow="CUSTOMER ACCOUNT" title={user.name} description={user.email} action={<Status value={user.status}/>}/><Alert type="success">{notice}</Alert>
    <form className="form-card narrow-form" onSubmit={formik.handleSubmit} noValidate>
      <h2>Account settings</h2><p className="muted">Only name and account status can be updated here.</p><Alert>{error}</Alert>
      <Field label="Full name" error={formik.touched.name&&formik.errors.name}>
        <input name="name" value={formik.values.name||""} onChange={formik.handleChange} onBlur={formik.handleBlur} required minLength={2} maxLength={100}/>
      </Field>
      <Field label="Email address"><input value={user.email||""} disabled/></Field>
      <Field label="Account status" error={formik.touched.status&&formik.errors.status}>
        <select name="status" value={formik.values.status} onChange={formik.handleChange} onBlur={formik.handleBlur}><option>Active</option><option>Inactive</option></select>
      </Field>
      <div className="form-actions"><Button type="submit" loading={busy}><Save size={16}/> Save changes</Button></div>
    </form>
  </>;
}

export function AdminRedemptionList() {
  const [page,setPage]=useState(1);const [status,setStatus]=useState("");const [customerId,setCustomerId]=useState("");const [couponId,setCouponId]=useState("");
  const data=useList("/admin/redemptions",{page,pageSize:20,status:status||undefined,customerId:customerId||undefined,couponId:couponId||undefined});
  return <><PageTitle eyebrow="REDEMPTION OPERATIONS" title="Redemptions" description="Review all customer redemption records and reversal status."/>
    <div className="filter-bar"><select value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option>Successful</option><option>Reversed</option></select><input className="filter-input" placeholder="Customer ID (24 characters)" value={customerId} onChange={e=>{setCustomerId(e.target.value);setPage(1)}} maxLength={24}/><input className="filter-input" placeholder="Coupon ID (24 characters)" value={couponId} onChange={e=>{setCouponId(e.target.value);setPage(1)}} maxLength={24}/></div>
    {data.error&&<Alert>{data.error}</Alert>}{data.loading?<Loading/>:<><DataTable rows={data.items} columns={[
      {key:"coupon",label:"Coupon",render:r=><b>{r.couponCodeSnapshot||r.couponId?.code||"—"}</b>},
      {key:"customer",label:"Customer",render:r=><span>{r.customerId?.name||"—"}<small className="cell-sub">{r.customerId?.email||""}</small></span>},
      {key:"orderReference",label:"Order reference"},
      {key:"discountAmountPaise",label:"Discount",render:r=>money(r.discountAmountPaise)},
      {key:"status",label:"Status",render:r=><Status value={r.status}/>},
      {key:"redeemedAt",label:"Redeemed",render:r=>dateTime(r.redeemedAt)},
      {key:"open",label:"",render:r=><Link className="icon-btn" to={`/admin/redemptions/${r._id}`}><Eye size={16}/></Link>}
    ]}/><Pagination page={page} pageSize={data.pageSize||20} total={data.total} onPage={setPage}/></>}
  </>;
}

export function AdminRedemptionDetail() {
  const {redemptionId}=useParams();const queryClient=useQueryClient();const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const redemptionQuery=useQuery({queryKey:["admin-redemption",redemptionId],queryFn:()=>fetchAdminRedemption(redemptionId),enabled:Boolean(redemptionId)});
  const r=redemptionQuery.data;const loading=redemptionQuery.isPending;

  const formik=useFormik({
    initialValues:{reason:""},
    validationSchema:Yup.object({
      reason:Yup.string().min(3,"Reason must be at least 3 characters.").max(500,"Reason cannot exceed 500 characters.").required("Reason for reversal is required.")
    }),
    onSubmit:async values=>{
      if(!window.confirm("Reverse this redemption? Usage capacity will be released once. This does not issue a refund."))return;
      setBusy(true);setError("");setNotice("");
      try{const d=unwrap(await api.post(`/admin/redemptions/${redemptionId}/reverse`,{reason:values.reason}));queryClient.setQueryData(["admin-redemption",redemptionId],d.redemption);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/redemptions"]});await queryClient.invalidateQueries({queryKey:["customer-redemptions"]});setNotice("Redemption reversed. Usage capacity has been released.")}
      catch(e){setError(getErrorMessage(e))}
      finally{setBusy(false)}
    }
  });

  if(loading)return <Loading/>;if(!r)return <Alert>{error||(redemptionQuery.error?getErrorMessage(redemptionQuery.error):"Redemption not found")}</Alert>;
  return <><BackLink to="/admin/redemptions"/><PageTitle eyebrow="REDEMPTION DETAIL" title={r.couponCodeSnapshot||r.couponId?.code||"Redemption"} description={`Order ${r.orderReference||"—"} · ${dateTime(r.redeemedAt)}`} action={<Status value={r.status}/>}/><Alert>{error}</Alert><Alert type="success">{notice}</Alert>
    <div className="detail-stats"><div><small>Eligible order amount</small><b>{money(r.eligibleOrderAmountPaise)}</b></div><div><small>Discount</small><b>{money(r.discountAmountPaise)}</b></div><div><small>Payable amount</small><b>{money(r.payableAmountPaise)}</b></div><div><small>Customer</small><b>{r.customerId?.name||"—"}</b></div></div>
    <div className="form-card narrow-form"><h2>Reversal</h2>{r.status==="Reversed"?<div className="reversal-box"><Status value="Reversed"/><p><b>Reason:</b> {r.reversal?.reason||"—"}</p><p><b>Reversed at:</b> {dateTime(r.reversal?.reversedAt)}</p></div>:<form onSubmit={formik.handleSubmit} noValidate>
      <Field label="Reason for reversal" hint="3–500 characters. Reversal is an audited, one-time action." error={formik.touched.reason&&formik.errors.reason}>
        <textarea name="reason" rows="4" minLength={3} maxLength={500} value={formik.values.reason} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <div className="form-actions"><Button type="submit" variant="danger" loading={busy}><RotateCcw size={16}/> Reverse redemption</Button></div>
    </form>}</div>
  </>;
}
