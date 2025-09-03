// src/API/auth.js
// Uses the centralized axios instance (which sets headers via setupAxios)
import api, { refreshAxiosAuth } from "./setupAxios";

/**
 * loginUser - unchanged
 */
export const loginUser = async (email, password) => {
  try {
    const response = await api.post(
      "/login",
      { email, password },
      { withCredentials: true }
    );

    const data = response?.data?.data ?? response?.data;
    const accessToken =
      data?.access_token ?? data?.accessToken ?? data?.token ?? null;
    const user = data?.user ?? null;

    if (accessToken) {
      localStorage.setItem("access_token", accessToken);
    }
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    refreshAxiosAuth();
    return response;
  } catch (error) {
    if (error.response && error.response.data) {
      throw { response: error.response };
    }
    throw new Error("Login failed. Please try again.");
  }
};

/**
 * signupUser:
 * - last two params support sending a company_name or company_id (optional).
 * - If companyId is present it will be sent as company_id.
 * - If companyName is present and companyId not set, it will send company_name.
 */
export const signupUser = async (
  firstName,
  lastName,
  email,
  password,
  mobileNumber,
  companyName = null,
  companyId = null
) => {
  try {
    const data = {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
      mobile_number: mobileNumber,
    };

    // prefer companyId if provided
    if (companyId) {
      data.company_id = companyId;
    } else if (companyName) {
      data.company_name = companyName;
    }

    const response = await api.post("/signup", data, { withCredentials: true });

    // persist token+user if returned
    const respData = response?.data?.data ?? response?.data;
    const accessToken =
      respData?.access_token ??
      respData?.accessToken ??
      respData?.token ??
      null;
    const user = respData?.user ?? null;

    if (accessToken) {
      localStorage.setItem("access_token", accessToken);
    }
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
    refreshAxiosAuth();

    return response;
  } catch (error) {
    if (error.response && error.response.data) {
      throw {
        message:
          error.response.data?.error?.Message ||
          error.response.data?.message ||
          "Signup failed.",
        code: error.response.data?.error?.errorCode || "DEFAULT",
        response: error.response,
      };
    }
    throw { message: "Signup failed. Please try again.", code: "DEFAULT" };
  }
};

/**
 * verifyEmail - unchanged
 */
export const verifyEmail = async (email, code) => {
  try {
    const payload = { email, code };
    const response = await api.post("/verify-code", payload, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      const body = error.response.data;
      const msg =
        body?.message ||
        (body?.error && (body.error.Message || body.error.message)) ||
        "Verification failed";
      throw new Error(msg);
    }
    throw new Error("Verification failed. Please try again.");
  }
};
