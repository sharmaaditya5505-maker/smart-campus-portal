require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');
const Subject = require('./models/Subject');
const Attendance = require('./models/Attendance');
const Marks = require('./models/Marks');
const Fee = require('./models/Fee');
const Notice = require('./models/Notice');
const Timetable = require('./models/Timetable');

const seed = async () => {
  try {
    await connectDB();
    await Promise.all([
      User.deleteMany(),
      Student.deleteMany(),
      Subject.deleteMany(),
      Attendance.deleteMany(),
      Marks.deleteMany(),
      Fee.deleteMany(),
      Notice.deleteMany(),
      Timetable.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@campus.edu',
      password: 'admin123',
      role: 'admin',
    });

    const faculty = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'faculty@campus.edu',
      password: 'faculty123',
      role: 'faculty',
    });

    const studentUser1 = await User.create({
      name: 'John Doe',
      email: 'john@student.edu',
      password: 'student123',
      role: 'student',
    });

    const studentUser2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@student.edu',
      password: 'student123',
      role: 'student',
    });

    const student1 = await Student.create({
      user: studentUser1._id,
      rollNumber: 'CS2024001',
      branch: 'Computer Science',
      semester: 4,
      section: 'A',
      phone: '9876543210',
      address: '123 Campus Road',
      parentName: 'Robert Doe',
      parentPhone: '9876543211',
    });

    const student2 = await Student.create({
      user: studentUser2._id,
      rollNumber: 'CS2024002',
      branch: 'Computer Science',
      semester: 4,
      section: 'A',
      phone: '9876543220',
      address: '456 College Avenue',
      parentName: 'Mary Smith',
      parentPhone: '9876543221',
    });

    const subjects = await Subject.insertMany([
      { name: 'Data Structures', code: 'CS401', branch: 'Computer Science', semester: 4, faculty: faculty._id, credits: 4 },
      { name: 'Database Systems', code: 'CS402', branch: 'Computer Science', semester: 4, faculty: faculty._id, credits: 4 },
      { name: 'Operating Systems', code: 'CS403', branch: 'Computer Science', semester: 4, faculty: faculty._id, credits: 3 },
    ]);

    const today = new Date();
    const dates = [0, 1, 2, 3, 4].map((d) => {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      return date;
    });

    for (const date of dates) {
      for (const subject of subjects) {
        await Attendance.create({
          student: student1._id,
          subject: subject._id,
          faculty: faculty._id,
          date,
          status: Math.random() > 0.2 ? 'present' : 'absent',
        });
        await Attendance.create({
          student: student2._id,
          subject: subject._id,
          faculty: faculty._id,
          date,
          status: Math.random() > 0.15 ? 'present' : 'absent',
        });
      }
    }

    for (const subject of subjects) {
      await Marks.create({ student: student1._id, subject: subject._id, internalMarks: 25, externalMarks: 42, practicalMarks: 18 });
      await Marks.create({ student: student2._id, subject: subject._id, internalMarks: 22, externalMarks: 38, practicalMarks: 16 });
    }

    await Fee.create({ student: student1._id, tuitionFee: 50000, hostelFee: 20000, transportFee: 5000, paidAmount: 45000 });
    await Fee.create({ student: student2._id, tuitionFee: 50000, hostelFee: 20000, transportFee: 5000, paidAmount: 75000 });

    await Notice.insertMany([
      { title: 'Semester Exam Schedule', description: 'Final exams begin from next month. Check the notice board for detailed schedule.', createdBy: admin._id },
      { title: 'Holiday Notice', description: 'Campus will remain closed on Independence Day.', createdBy: admin._id },
      { title: 'Library Hours Extended', description: 'Library will remain open till 9 PM during exam season.', createdBy: faculty._id },
    ]);

    await Timetable.insertMany([
      { branch: 'Computer Science', semester: 4, section: 'A', day: 'Monday', startTime: '09:00', endTime: '10:00', subject: subjects[0]._id, faculty: faculty._id, room: 'Lab 101' },
      { branch: 'Computer Science', semester: 4, section: 'A', day: 'Tuesday', startTime: '10:00', endTime: '11:00', subject: subjects[1]._id, faculty: faculty._id, room: 'Room 202' },
      { branch: 'Computer Science', semester: 4, section: 'A', day: 'Wednesday', startTime: '11:00', endTime: '12:00', subject: subjects[2]._id, faculty: faculty._id, room: 'Room 303' },
    ]);

    console.log('Database seeded successfully!');
    console.log('\nDemo Accounts:');
    console.log('Admin:   admin@campus.edu / admin123');
    console.log('Faculty: faculty@campus.edu / faculty123');
    console.log('Student: john@student.edu / student123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seed();
