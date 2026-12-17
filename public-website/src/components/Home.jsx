import "./Home.css";

const Home = ({ title, description }) => {
  return (
    <>
      <section className="home">
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
    </>
  );
};

export default Home;