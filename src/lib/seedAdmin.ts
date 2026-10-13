import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function seedAdminUser() {
  try {
    await connectToDatabase();
    const adminCount = await User.countDocuments();
    if (adminCount === 0) {
      console.log("Seeding default Super Admin credentials...");
      const hashedPassword = await bcrypt.hash("6S0YtP2tNZ8QodAG", 10);
      await User.create({
        name: "Super Admin",
        email: "kaishiinnovations@gmail.com",
        password: hashedPassword,
        role: "Super Admin",
      });
      console.log("Super Admin seeded successfully: kaishiinnovations@gmail.com / 6S0YtP2tNZ8QodAG");
    }
  } catch (error) {
    console.error("Error seeding default admin:", error);
  }
}
