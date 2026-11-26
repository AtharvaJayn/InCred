import CopyButton from "./CopyButton";
import { SHEET_ENDPOINT, GA_MEASUREMENT_ID } from "../config";

export default function Footer() {
  return (
    <>
    <footer className="footer">
      <div className="wrap footer__inner">
        <div className="footer__brandcol stack" style={{ "--gap": ".75rem" }}>
          <a className="footer__brand" href="#home">ICC</a>
          <p className="muted">LinkedIn content for partners at finance and advisory firms, written by a chartered accountant.</p>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Contact</h2>
          <div className="copy-field">
            <span className="copy-field__value" id="footer-email">disha.atolia@gmail.com</span>
            {" "}
            <CopyButton target="footer-email">Copy</CopyButton>
          </div>
          <a href="https://www.linkedin.com/in/disha-atolia" target="_blank" rel="noopener">LinkedIn</a>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">On this site</h2>
          {/* HIDDEN 7 Nov 2026, see HIDDEN_SECTIONS.md:
          <a href="#pricing">Pricing</a>
          {" "} */}
          <a href="#case-study">Case studies</a>
          {" "}
          <a href="#faq">FAQ</a>
          {" "}
          <a href="#about">About</a>
          {" "}
          <a href="#audit">Free profile audit</a>
        </div>
        <div className="footer__col">
          <h2 className="footer__h">Privacy</h2>
          <details className="footer__privacy">
            <summary>How this site handles data</summary>
            <p className="small muted">
              {/* 19 Nov 2026: was "This site sets no cookies." before Google Analytics was added. */}
              {GA_MEASUREMENT_ID ? "This site uses Google Analytics, which sets cookies, to count visits and see which pages and buttons are used. It never receives what you type into the audit form. To opt out, block cookies for this site or use Google's Analytics opt-out add-on." : "This site sets no cookies."} Its fonts load from Google Fonts, which, like any web request, sees your IP address. {SHEET_ENDPOINT ? "When you send the audit form, your answers are stored in a private Google Sheet that only we can open, and are used only to prepare your audit." : "Anything you type into the audit form stays in your browser and is never sent; we only see what you email us."}
            </p>
          </details>
        </div>
      </div>
      <p className="footer__mark" aria-hidden="true">ICC</p>
    </footer>
    </>
  );
}
