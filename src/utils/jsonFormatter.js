// src/utils/jsonFormatter.js
export const formatArchitecturePayload = (data) => {
  try {
    return JSON.stringify(data, null, 2);
  } catch (error) {
    return String(data);
  }
};
