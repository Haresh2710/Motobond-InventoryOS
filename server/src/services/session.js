import mongoose from "mongoose";

export const withTransaction = async fn => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(fn);
  } finally {
    await session.endSession();
  }
};
