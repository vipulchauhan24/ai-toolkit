import { dollars, total } from "../lib/total";

const prices = [1250, 899, 4500];

export default function Page() {
  return (
    <main>
      <h1>Order total</h1>
      <p className="muted">Three items in this order.</p>
      <section className="panel" aria-labelledby="total-heading">
        <h2 id="total-heading">Total</h2>
        <p className="total">{dollars(total(prices))}</p>
        <button type="button" className="button">
          Pay now
        </button>
      </section>
    </main>
  );
}
