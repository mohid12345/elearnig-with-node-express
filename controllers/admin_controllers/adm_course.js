const categoryCollection = require("../../models/category");
const courseCollection = require("../../models/course");
const creatorCollection = require("../../models/creatorSchema");
const multer = require("multer");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

//render course list page
module.exports.getCourseList = async (req, res) => {
    try {
        const coursedata = await courseCollection.find();
        res.render("admin-courselist", { coursedata });
    } catch (error) {
        console.error(error);
    }
};

// render add course page
module.exports.getAddCourse = async (req, res) => {
    try {
        const categorydata = await categoryCollection.find();
        const categories = Array.isArray(categorydata) ? categorydata : [categorydata];
        const creators = await creatorCollection.find({ status: { $ne: "Block" } }); // Get unblocked creators
        res.render("admin-addcourse", { categories, creators });
    } catch (error) {
        console.error("Error in getAddCourse:", error);
        res.status(500).render("admin-addcourse", { 
            categories: [], 
            creators: [],
            error: "Error loading page. Please try again." 
        });
    }
};
// Combined course upload - single submit process (similar to creator side)
module.exports.postCourse = async (req, res) => {
    try {
        // Validate required fields
        if (!req.body.courseName || !req.body.courseDiscription || !req.body.courseCategory || 
            !req.body.courseAuthor || !req.body.courseAmount || !req.body.courseDuration || 
            !req.body.courseLessonNos) {
            return res.status(400).json({ success: false, message: 'Please fill all required fields' });
        }

        let imageIds = [];
        
        // Handle images - can come from multer (req.files array) or express-fileupload (req.files.courseImg)
        if (req.files) {
            // Check if it's multer format (array) or express-fileupload format (object)
            if (Array.isArray(req.files)) {
                // Multer format
                req.files.forEach((element) => {
                    imageIds.push(element.path);
                });
            } else if (req.files.courseImg) {
                // express-fileupload format - save images to uploads folder
                const courseImgFiles = Array.isArray(req.files.courseImg) ? req.files.courseImg : [req.files.courseImg];
                const uploadsDir = path.join(__dirname, '../../uploads');
                
                // Ensure uploads directory exists
                if (!fs.existsSync(uploadsDir)) {
                    fs.mkdirSync(uploadsDir, { recursive: true });
                }

                for (const file of courseImgFiles) {
                    const fileName = file.name || `course_${Date.now()}_${Math.random().toString(36).substring(7)}.${file.mimetype.split('/')[1]}`;
                    const filePath = path.join(uploadsDir, fileName);
                    await file.mv(filePath);
                    imageIds.push(`uploads/${fileName}`);
                }
            }
        }

        if (imageIds.length === 0) {
            return res.status(400).json({ success: false, message: 'Please upload course thumbnail images' });
        }

        // Determine course author - use creator name if creator selected, otherwise use manual entry
        let courseAuthor = req.body.courseAuthor;
        let creatorEmail = null;
        
        if (req.body.selectedCreator && req.body.selectedCreator !== 'none') {
            const creator = await creatorCollection.findById(req.body.selectedCreator);
            if (creator) {
                courseAuthor = creator.creatorName;
                creatorEmail = creator.email;
            }
        }

        // Create course with details
        const newCourse = await courseCollection.create({
            courseName: req.body.courseName,
            courseDiscription: req.body.courseDiscription,
            courseRequirements: req.body.courseRequirements || '',
            courseForwho: req.body.courseForwho || '',
            courseCategory: req.body.courseCategory,
            courseAuthor: courseAuthor,
            courseAmount: req.body.courseAmount,
            courseDuration: req.body.courseDuration,
            courseLessonNos: req.body.courseLessonNos,
            courseImg: imageIds,
            creatorEmail: creatorEmail, // Store creator email if creator was selected
        });

        const courseId = newCourse._id;

        // Process videos if uploaded (from cloudinary middleware)
        if (req.cloudinaryVideoUrls && req.cloudinaryVideoUrls.length > 0) {
            const videoUrls = req.cloudinaryVideoUrls;
            videoUrls.forEach((url) => {
                newCourse.courseVid.push({ url });
            });
            await newCourse.save();
        }

        return res.status(200).json({ 
            success: true, 
            message: 'Course created successfully', 
            courseId: courseId 
        });
    } catch (error) {
        console.error("Error in postCourse:", error);
        return res.status(500).json({ success: false, message: 'Internal Server Error: ' + error.message });
    }
};

// Keep postCourseVideo for backward compatibility (optional)
module.exports.postCourseVideo = async (req, res) => {
    try {
        const courseId = req.body.courseId || req.query.courseId;
        if (!courseId) {
            return res.status(400).json({ success: false, message: 'Course ID is required' });
        }

        if (req.files && req.cloudinaryVideoUrls) {
            const videoUrls = req.cloudinaryVideoUrls;
            const course = await courseCollection.findById(courseId);

            if (course) {
                videoUrls.forEach((url) => {
                    course.courseVid.push({ url });
                });
                await course.save();
                return res.status(200).json({ success: true, message: 'Videos uploaded successfully' });
            } else {
                return res.status(404).json({ success: false, message: 'Course not found' });
            }
        } else {
            return res.status(400).json({ success: false, message: 'No videos uploaded' });
        }
    } catch (error) {
        console.error("Error in postCourseVideo:", error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};


// delete a course
module.exports.deleteCourse = async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        
        if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
            if (isAjax) {
                return res.status(400).json({ success: false, message: "Invalid course ID" });
            }
            return res.status(400).redirect("/admin/course-list");
        }
        
        const result = await courseCollection.deleteOne({ _id: courseId });
        if (result.deletedCount === 1) {
            if (isAjax) {
                return res.json({ success: true, message: "Course deleted successfully" });
            }
            res.redirect("/admin/course-list");
        } else {
            if (isAjax) {
                return res.status(404).json({ success: false, message: "Course not found" });
            }
            res.status(404).send("Course not found");
        }
    } catch (error) {
        console.error(error);
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        if (isAjax) {
            return res.status(500).json({ success: false, message: "Internal Server Error" });
        }
        res.status(500).redirect("/admin/course-list");
    }
};

// render course edit page
module.exports.editCourse = async (req, res) => {
    try {
        const course = req.params.courseId;
        const coursedata = await courseCollection.findOne({ _id: course });
        const categorydata = await categoryCollection.find();
        res.render("admin-editcourse", { coursedata, categorydata });
    } catch (error) {
        console.log(error);
    }
};

//saving edited details into the db
module.exports.updateCourse = async (req, res) => {
    try {
        const editId = req.params.courseId;
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        
        if (!editId || !mongoose.Types.ObjectId.isValid(editId)) {
            if (isAjax) {
                return res.status(400).json({ success: false, message: "Invalid course ID" });
            }
            return res.status(400).redirect("/admin/course-list");
        }
        
        const existingCourse = await courseCollection.findById(editId);
        if (!existingCourse) {
            if (isAjax) {
                return res.status(404).json({ success: false, message: "Course not found" });
            }
            return res.status(404).redirect("/admin/course-list");
        }

        const { courseName, courseDiscription, courseCategory, courseBrand, courseAmount, courseSize, courseStock } =
            req.body;

        // Get newly uploaded photos if any
        let updatedPhotos = existingCourse.courseImg;
        if (req.files && Array.isArray(req.files) && req.files.length > 0) {
            const courseImg = req.files;
            const newPhotos = courseImg.map((element) => ({ name: element.filename, path: element.path }));
            const picPaths = newPhotos.map((photo) => photo.path);
            // Include old photos that weren't edited
            updatedPhotos = existingCourse.courseImg.map((oldPhoto, index) =>
                picPaths[index] ? picPaths[index] : oldPhoto
            );
        }
        
        const updatedData = {
            courseName,
            courseDiscription,
            courseCategory,
            courseBrand,
            courseAmount,
            courseSize,
            courseStock,
            courseImg: updatedPhotos,
        };
        const updatedCourse = await courseCollection.findByIdAndUpdate(editId, updatedData, { new: true });
        
        if (isAjax) {
            return res.json({ success: true, message: "Course updated successfully", course: updatedCourse });
        }
        res.redirect("/admin/course-list");
    } catch (error) {
        console.log(error);
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        if (isAjax) {
            return res.status(500).json({ success: false, message: "An error occurred while updating the course" });
        }
        res.redirect("/admin/edit-course", { error: "An error occurred while updating the course, please try again" });
    }
};
