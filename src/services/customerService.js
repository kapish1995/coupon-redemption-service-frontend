import { api, unwrap } from "../api/client.js";

export async function fetchCustomerRedemptions(params) {
  return unwrap(await api.get("/redemptions/me", { params }));
}

export async function fetchCustomerRedemption(redemptionId) {
  return unwrap(await api.get(`/redemptions/${redemptionId}`)).redemption;
}
