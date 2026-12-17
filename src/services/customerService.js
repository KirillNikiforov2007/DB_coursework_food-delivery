import {
  findAllCustomers,
  findCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
} from "../repositories/customerRepository.js";

const validateId = (id) => {
  const customerId = Number(id);

  if (!Number.isInteger(customerId) || customerId <= 0) {
    const error = new Error("Invalid customer ID");
    error.statusCode = 400;
    throw error;
  }

  return customerId;
};

const validateCustomerData = (data) => {
  const { firstName, lastName, phone, email } = data;

  if (
    typeof firstName !== "string" ||
    !firstName.trim() ||
    typeof lastName !== "string" ||
    !lastName.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    const error = new Error("All customer fields are required");
    error.statusCode = 400;
    throw error;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    const error = new Error("Invalid email address");
    error.statusCode = 400;
    throw error;
  }

  return {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    phone: phone.trim(),
    email: email.trim()
  };
};

export const getAllCustomers = async () => {
  return findAllCustomers();
};

export const getCustomer = async (id) => {
  const customerId = validateId(id);
  const customer = await findCustomerById(customerId);

  if (!customer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  return customer;
};

export const addCustomer = async (data) => {
  const validatedData = validateCustomerData(data);
  return createCustomer(validatedData);
};

export const editCustomer = async (id, data) => {
  const customerId = validateId(id);

  await getCustomer(customerId);

  const validatedData = validateCustomerData(data);

  return updateCustomer(customerId, validatedData);
};

export const removeCustomer = async (id) => {
  const customerId = validateId(id);

  await getCustomer(customerId);

  return deleteCustomer(customerId);
};