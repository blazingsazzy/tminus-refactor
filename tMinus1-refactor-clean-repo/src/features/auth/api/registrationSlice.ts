import { SignUpFormData } from "@shared/types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RegistrationState {
  fullName: string;
  email: string;
  password: string;
  mobile: string;
}

const initialState: RegistrationState = {
  fullName: "",
  email: "",
  password: "",
  mobile: "",
};

export const registrationSlice = createSlice({
  name: "registration",
  initialState,
  reducers: {
    setIntitialFormData(state, action: PayloadAction<SignUpFormData>) {
      state.fullName = action.payload.fullName;
      state.email = action.payload.email;
      state.password = action.payload.password;
    },
    setMobile(state, action: PayloadAction<string>) {
      state.mobile = action.payload;
    },
  },
});

export const { setIntitialFormData, setMobile } = registrationSlice.actions;
export default registrationSlice.reducer;
