import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";
import Company from "./models/Company.js";
import Lead from "./models/Lead.js";
import Task from "./models/Task.js";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Company.deleteMany(), Lead.deleteMany(), Task.deleteMany()]);

  const hash = await bcrypt.hash("password123", 10);
  const [admin, john, priya] = await User.create([
    { name: "Admin", email: "admin@crm.com", password: hash, role: "admin" },
    { name: "John", email: "john@crm.com", password: hash, role: "user" },
    { name: "Priya", email: "priya@crm.com", password: hash, role: "user" },
  ]);

  const [abc, zenith, greenleaf] = await Company.create([
    { name: "ABC Corp", industry: "IT", location: "Chennai" },
    { name: "Zenith Textiles", industry: "Manufacturing", location: "Erode" },
    { name: "Greenleaf Foods", industry: "Food", location: "Coimbatore" },
  ]);

  const leads = await Lead.create([
    { name: "Ravi Kumar", email: "ravi@mail.com", phone: "9876500001", status: "New", assignedTo: john._id, company: abc._id },
    { name: "Meena S", email: "meena@mail.com", phone: "9876500002", status: "Contacted", assignedTo: priya._id, company: abc._id },
    { name: "Karthik R", email: "karthik@mail.com", phone: "9876500003", status: "Qualified", assignedTo: john._id, company: zenith._id },
    { name: "Anitha M", email: "anitha@mail.com", phone: "9876500004", status: "Qualified", assignedTo: admin._id, company: greenleaf._id },
    { name: "Suresh P", email: "suresh@mail.com", phone: "9876500005", status: "Lost", assignedTo: priya._id, company: zenith._id },
    { name: "Divya L", email: "divya@mail.com", phone: "9876500006", status: "New", assignedTo: john._id, company: greenleaf._id },
    { name: "Arun V", email: "arun@mail.com", phone: "9876500007", status: "Contacted", assignedTo: admin._id, company: abc._id },

    { name: "Deleted Demo", email: "deleted@mail.com", status: "New", isDeleted: true },
  ]);

  const today = new Date();
  const daysFromNow = (n) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n, 12);

  await Task.create([
    { title: "Call to introduce services", lead: leads[0]._id, assignedTo: john._id, createdBy: admin._id, dueDate: daysFromNow(0) },
    { title: "Send proposal", lead: leads[2]._id, assignedTo: john._id, createdBy: admin._id, dueDate: daysFromNow(0), status: "In Progress" },
    { title: "Follow-up email", lead: leads[1]._id, assignedTo: priya._id, createdBy: admin._id, dueDate: daysFromNow(2) },
    { title: "Schedule demo", lead: leads[3]._id, assignedTo: admin._id, createdBy: john._id, dueDate: daysFromNow(3) },
    { title: "Share pricing sheet", lead: leads[5]._id, assignedTo: priya._id, createdBy: admin._id, dueDate: daysFromNow(-1), status: "Completed" },
    { title: "Collect feedback", lead: leads[4]._id, assignedTo: john._id, createdBy: admin._id, dueDate: daysFromNow(-2), status: "Completed" },
  ]);

  console.log("Seed done. Login with admin@crm.com / password123");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
