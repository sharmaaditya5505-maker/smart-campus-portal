const Student = require('../models/Student');
const User = require('../models/User');

exports.getStudents = async (req, res) => {
  try {
    const { search, branch, semester } = req.query;
    const filter = {};
    if (branch) filter.branch = branch;
    if (semester) filter.semester = Number(semester);

    let students = await Student.find(filter).populate('user', 'name email role').sort({ rollNumber: 1 });

    if (search) {
      const term = search.toLowerCase();
      students = students.filter(
        (s) =>
          s.rollNumber.toLowerCase().includes(term) ||
          s.user?.name?.toLowerCase().includes(term) ||
          s.branch.toLowerCase().includes(term)
      );
    }
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', 'name email role');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { name, email, password, rollNumber, branch, semester, section, phone, address, parentName, parentPhone } =
      req.body;

    if (!name || !email || !password || !rollNumber || !branch || !semester || !section) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    const rollExists = await Student.findOne({ rollNumber });
    if (rollExists) {
      return res.status(400).json({ message: 'Roll number already registered' });
    }

    const user = await User.create({ name, email, password, role: 'student' });
    const student = await Student.create({
      user: user._id,
      rollNumber,
      branch,
      semester,
      section,
      phone,
      address,
      parentName,
      parentPhone,
    });
    const populated = await Student.findById(student._id).populate('user', 'name email role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { name, email, rollNumber, branch, semester, section, phone, address, parentName, parentPhone } = req.body;

    if (email) {
      const emailExists = await User.findOne({ email, _id: { $ne: student.user } });
      if (emailExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }
    }
    if (rollNumber) {
      const rollExists = await Student.findOne({ rollNumber, _id: { $ne: student._id } });
      if (rollExists) {
        return res.status(400).json({ message: 'Roll number already registered' });
      }
    }

    if (name || email) {
      await User.findByIdAndUpdate(student.user, {
        ...(name && { name }),
        ...(email && { email }),
      });
    }

    Object.assign(student, {
      ...(rollNumber && { rollNumber }),
      ...(branch && { branch }),
      ...(semester && { semester }),
      ...(section && { section }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(parentName !== undefined && { parentName }),
      ...(parentPhone !== undefined && { parentPhone }),
    });
    await student.save();

    const populated = await Student.findById(student._id).populate('user', 'name email role');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await User.findByIdAndDelete(student.user);
    await student.deleteOne();
    res.json({ message: 'Student removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
