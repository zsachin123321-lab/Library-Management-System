const Borrowal = require('../models/borrowal')
const mongoose = require("mongoose");
const Book = require("../models/book");

const getBorrowal = async (req, res) => {
    const borrowalId = req.params.id;

    Borrowal.findById(borrowalId, (err, borrowal) => {
        if (err) {
            return res.status(400).json({ success: false, err });
        }

        return res.status(200).json({
            success: true,
            borrowal
        });
    });
}

const getAllBorrowals = async (req, res) => {
    Borrowal.aggregate([{
        $lookup: {
            from: "users",
            localField: "memberId",
            foreignField: "_id",
            as: "member"
        },
    },
        {
            $unwind: "$member"
        },
        {
            $lookup: {
                from: "books",
                localField: "bookId",
                foreignField: "_id",
                as: "book"
            },
        },
        {
            $unwind: "$book"
        },]).exec((err, borrowals) => {
        if (err) {
            return res.status(400).json({success: false, err});
        }

        return res.status(200).json({
            success: true,
            borrowalsList: borrowals
        });
    })
}

const addBorrowal = async (req, res) => {
    try {
        const { memberId, bookId, borrowedDate, dueDate, status } = req.body;

        // Validate member ID
        if (!mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        // Validate book ID
        if (!mongoose.Types.ObjectId.isValid(bookId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid book ID"
            });
        }

        // Check whether the book exists
        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        // Check book availability
        if (!book.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Book is already borrowed"
            });
        }

        // Create borrowal
        const newBorrowal = await Borrowal.create({
            memberId,
            bookId,
            borrowedDate,
            dueDate,
            status
        });

        // Update book availability
        await Book.findByIdAndUpdate(bookId, {
            isAvailable: false
        });

        return res.status(201).json({
            success: true,
            newBorrowal
        });

    } catch (error) {
        console.error("Add borrowal error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add borrowal",
            error: error.message
        });
    }
};

const updateBorrowal = async (req, res) => {
    const borrowalId = req.params.id
    const updatedBorrowal = req.body

    Borrowal.findByIdAndUpdate(borrowalId,updatedBorrowal, (err, borrowal) => {
        if (err) {
            return res.status(400).json({ success: false, err });
        }

        return res.status(200).json({
            success: true,
            updatedBorrowal: borrowal
        });
    })
}

const deleteBorrowal = async (req, res) => {
    const borrowalId = req.params.id

    Borrowal.findByIdAndDelete(borrowalId, (err, borrowal) => {
        if (err) {
            return res.status(400).json({success: false, err});
        }

        Book.findByIdAndUpdate(borrowal.bookId, {isAvailable: true}, (err, book) => {
            if (err) {
                return res.status(400).json({success: false, err});
            }

            return res.status(200).json({
                success: true,
                deletedBorrowal: borrowal
            });
        });
    })
}

module.exports = {
    getBorrowal,
    getAllBorrowals,
    addBorrowal,
    updateBorrowal,
    deleteBorrowal
}
