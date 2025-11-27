import Product from "../models/Product.js";

export const createProduct = async (req, res) => {
    const { name, price, description, category } = req.body;

    const newProduct = new Product({
        name,
        price,
        description,
        category,
        image: req.file ? "/uploads/" + req.file.filename : null
    });

    await newProduct.save();
    res.json(newProduct);
};

export const getProducts = async (req, res) => {
    const products = await Product.find();
    res.json(products);
};

export const updateProduct = async (req, res) => {
    const id = req.params.id;

    const update = req.body;
    if (req.file) update.image = "/uploads/" + req.file.filename;

    const product = await Product.findByIdAndUpdate(id, update, { new: true });
    res.json(product);
};

export const deleteProduct = async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true });
};
