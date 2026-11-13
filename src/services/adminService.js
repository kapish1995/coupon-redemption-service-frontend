import { api, unwrap } from "../api/client.js";

export async function fetchAdminList(path, params) {
  return unwrap(await api.get(path, { params })) || { items: [], page: 1, pageSize: 20, total: 0 };
}

export async function fetchCoupon(couponId) {
  return unwrap(await api.get(`/admin/coupons/${couponId}`)).coupon;
}

export async function fetchCustomer(userId) {
  return unwrap(await api.get(`/admin/users/${userId}`)).user;
}

export async function fetchAdminRedemption(redemptionId) {
  return unwrap(await api.get(`/admin/redemptions/${redemptionId}`)).redemption;
}
