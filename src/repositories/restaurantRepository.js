import { prisma } from "../db.js";

export const getRestaurantMenuQuery = async ({
  restaurantId,
  limit,
  offset
}) => {
  return prisma.dish.findMany({
    where: {
      isAvailable: true,
      category: {
        restaurantId
      }
    },
    include: {
      category: {
        select: {
          categoryId: true,
          name: true
        }
      }
    },
    orderBy: {
      price: "asc"
    },
    take: limit,
    skip: offset
  });
};