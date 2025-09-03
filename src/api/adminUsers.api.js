// src/API/adminUsers.api.js
import axios from "./setupaxios";

/**
 * Helpers for Super Admin pages.
 * These functions DO NOT require passing X-User-Email explicitly.
 * The axios instance (setupAxios) will add X-User-Email from localStorage.
 */

// NOTE: kept param signatures for backward compatibility but they are ignored.
export const getCompanies = async () => {
  try {
    const res = await axios.get("/api/companies");
    return res.data?.companies || [];
  } catch (error) {
    console.error("getCompanies error:", error.response ?? error.message);
    throw error;
  }
};

export const getAllUsers = async (superAdminEmail) => {
  try {
    // don't send header manually — axios instance attaches X-User-Email
    const res = await axios.get("/api/superadmin/users");
    return res.data?.users || [];
  } catch (error) {
    console.error("getAllUsers error:", error.response ?? error.message);
    throw error;
  }
};

export const updateUserRole = async (
  superAdminEmail,
  userId,
  role,
  companyId
) => {
  try {
    const res = await axios.put(`/api/superadmin/users/${userId}/role`, {
      role,
      company_id: companyId,
    });
    return res.data;
  } catch (error) {
    console.error("updateUserRole error:", error.response ?? error.message);
    throw error;
  }
};

export const deleteUserById = async (superAdminEmail, userId) => {
  try {
    const res = await axios.delete(`/api/superadmin/users/${userId}`);
    return res.data;
  } catch (error) {
    console.error("deleteUserById error:", error.response ?? error.message);
    throw error;
  }
};
