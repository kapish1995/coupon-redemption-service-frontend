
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

import CouponForm from "./CouponForm.jsx";
export function CouponCreate() {
  const queryClient=useQueryClient(); const nav=useNavigate(); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const local=dateInputIST(new Date());
  const [initial]=useState({code:"",discountType:"Percentage",discountValue:"",validFrom:local,validUntil:"",totalUsageLimit:"100",perCustomerUsageLimit:"1",description:""});
  const submit=async f=>{setBusy(true);setError("");try{await api.post("/admin/coupons",{...f,discountValue:f.discountValue,validFrom:toISOStringFromIST(f.validFrom),validUntil:toISOStringFromIST(f.validUntil),totalUsageLimit:Number(f.totalUsageLimit),perCustomerUsageLimit:Number(f.perCustomerUsageLimit)});await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});nav("/admin/coupons")}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  return <><BackLink to="/admin/coupons"/><PageTitle eyebrow="COUPON MANAGEMENT" title="Create coupon" description="Configure discount rules, validity and usage limits."/><CouponForm initial={initial} onSubmit={submit} busy={busy} error={error} submitLabel="Create coupon"/></>;
}

