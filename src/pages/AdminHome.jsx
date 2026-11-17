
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

