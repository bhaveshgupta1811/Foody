import { api } from "../../config/api";
import {
  GET_CUSTOMERS_FAILURE,
  GET_CUSTOMERS_REQUEST,
  GET_CUSTOMERS_SUCCESS,
  GET_PENDING_CUSTOMERS_FAILURE,
  GET_PENDING_CUSTOMERS_REQUEST,
  GET_PENDING_CUSTOMERS_SUCCESS,
} from "./superAdmin.actionType";

/* Both thunks previously sent NO Authorization header, while the backend
   guards `/api/**` with `.authenticated()` — so both always came back 401.
   The token is now attached, matching every other thunk in this codebase. */
const authHeader = (jwt) => ({
  headers: { Authorization: `Bearer ${jwt || localStorage.getItem("jwt")}` },
});

export const getCustomers = (jwt) => {
  return async (dispatch) => {
    dispatch({ type: GET_CUSTOMERS_REQUEST });
    try {
      const { data } = await api.get("/api/customers", authHeader(jwt));
      dispatch({ type: GET_CUSTOMERS_SUCCESS, payload: data });
    } catch (error) {
      dispatch({ type: GET_CUSTOMERS_FAILURE, error: error.message });
    }
  };
};

export const getPendingCustomers = (jwt) => {
  return async (dispatch) => {
    dispatch({ type: GET_PENDING_CUSTOMERS_REQUEST });
    try {
      /* Was pointed at "api/customers" — the SAME endpoint as getCustomers,
         so "pending restaurant requests" returned every user on the
         platform. SupperAdminController exposes a real endpoint for this. */
      const { data } = await api.get("/api/pending-customers", authHeader(jwt));
      dispatch({ type: GET_PENDING_CUSTOMERS_SUCCESS, payload: data });
    } catch (error) {
      dispatch({ type: GET_PENDING_CUSTOMERS_FAILURE, error: error.message });
    }
  };
};
