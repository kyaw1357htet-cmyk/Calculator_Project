import React from "react";
import "./Button.css";
const Button = ({ clickEventHandling }) => {
  return (
    <div className="btn-container">
      <div className="btn-group">
        <button type="button" className="btn btn-action" onClick={() => clickEventHandling('C')}>
          C
        </button>
        <button type="button" className="btn btn-function" onClick={() => clickEventHandling('(')}>
          (
        </button>
        <button type="button" className="btn btn-function" onClick={() => clickEventHandling(')')}>
          )
        </button>
        <button type="button" className="btn btn-action btn-back" onClick={() => clickEventHandling('Back')}>
          Back
        </button>
      </div>

      <div className="btn-group">
        <button type="button" className="btn" onClick={() => clickEventHandling('7')}>
          7
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('8')}>
          8
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('9')}>
          9
        </button>
        <button type="button" className="btn btn-operator" onClick={() => clickEventHandling('+')}>
          +
          </button>
      </div>

      <div className="btn-group">
        <button type="button" className="btn" onClick={() => clickEventHandling('4')}>
          4
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('5')}>
          5
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('6')}>
          6
        </button>
        <button type="button" className="btn btn-operator" onClick={() => clickEventHandling('-')}>
          -
        </button>
      </div>

      <div className="btn-group">
        <button type="button" className="btn" onClick={() => clickEventHandling('1')}>
          1
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('2')}>
          2
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('3')}>
          3
        </button>
        <button type="button" className="btn btn-operator" onClick={() => clickEventHandling('*')}>
          *
        </button>
      </div>

      <div className="btn-group">
        <button type="button" className="btn" onClick={() => clickEventHandling('.')}>
          .
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('0')}>
          0
        </button>
        <button type="button" className="btn" onClick={() => clickEventHandling('00')}>
          00
        </button>
        <button type="button" className="btn btn-operator" onClick={() => clickEventHandling('/')}>
          /
        </button>
      </div>

      <div className="btn-group">
        <button type="button" className="btn btn-code-lab">Code Lab</button>
        <button type="button" className="btn btn-long btn-equals" onClick={() => clickEventHandling('=')}>
          =
        </button>
      </div>
    </div>
  );
};

export default Button;
