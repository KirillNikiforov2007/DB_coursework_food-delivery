import { prisma } from "../db.js";

export const findAllCustomers = async () => {
  return prisma.customer.findMany({
    orderBy: {
      customerId: "asc"
    }
  });
};

export const findCustomerById = async (id) => {
  return prisma.customer.findUnique({
    where: {
      customerId: Number(id)
    }
  });
};

export const createCustomer = async (data) => {
  return prisma.customer.create({
    data
  });
};

export const updateCustomer = async (id, data) => {
  return prisma.customer.update({
    where: {
      customerId: Number(id)
    },
    data
  });
};

export const deleteCustomer = async (id) => {
  return prisma.customer.delete({
    where: {
      customerId: Number(id)
    }
  });
};