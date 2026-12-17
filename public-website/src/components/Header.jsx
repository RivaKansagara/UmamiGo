import { Link } from "react-router-dom";
import "./Header.css";

const Header = ({ logo, navLinks }) => {
  return (
    <>
      <header>
        <h2>{logo}</h2>

        <nav>
          {navLinks.map((item, index) => {
            return (
              <Link to={item.path} key={index}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
};

export default Header;
