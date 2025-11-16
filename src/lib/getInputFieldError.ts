export interface IInputErrorState {
  success: boolean;
  errors: {
    field: string;
    message: string;
  }[];
}

export const getInputFieldError = (
  filedName: string,
  state: IInputErrorState
) => {
  if (state && state.errors) {
    const error = state.errors.find((err) => err.field === filedName);
    return error ? error.message : null;
  } else {
    return null;
  }
};
