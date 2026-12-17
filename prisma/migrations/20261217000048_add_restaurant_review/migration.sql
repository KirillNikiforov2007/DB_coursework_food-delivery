-- CreateTable
CREATE TABLE "RestaurantReview" (
    "ReviewID" SERIAL NOT NULL,
    "CustomerID" INTEGER NOT NULL,
    "RestaurantID" INTEGER NOT NULL,
    "Rating" INTEGER NOT NULL,
    "Comment" TEXT,
    "ReviewDate" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RestaurantReview_pkey" PRIMARY KEY ("ReviewID")
);

-- CreateIndex
CREATE INDEX "RestaurantReview_CustomerID_idx" ON "RestaurantReview"("CustomerID");

-- CreateIndex
CREATE INDEX "RestaurantReview_RestaurantID_idx" ON "RestaurantReview"("RestaurantID");

-- AddForeignKey
ALTER TABLE "RestaurantReview" ADD CONSTRAINT "RestaurantReview_CustomerID_fkey" FOREIGN KEY ("CustomerID") REFERENCES "Customer"("CustomerID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RestaurantReview" ADD CONSTRAINT "RestaurantReview_RestaurantID_fkey" FOREIGN KEY ("RestaurantID") REFERENCES "Restaurant"("RestaurantID") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RestaurantReview"
ADD CONSTRAINT "restaurantreview_rating_check"
CHECK ("Rating" BETWEEN 1 AND 5);