import "./Products.css";

const Products = ({ title }) => {
  return (
    <>
      <section className="products" id="products">
        <h2>{title}</h2>
      </section>
    </>
  );
};

export default Products;