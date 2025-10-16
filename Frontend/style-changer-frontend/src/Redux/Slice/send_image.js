import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../axiosInstance/axios";

export const sendImage = createAsyncThunk(
  "images/sendImage",
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/api/style-transfer", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);