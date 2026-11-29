import { Component } from 'react';

/** Bắt lỗi giao diện để không hiện màn hình trắng. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[MathKids] Lỗi giao diện:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="state state--error" role="alert" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <div className="state__icon" aria-hidden="true">😵</div>
        <h3>Ôi, có lỗi xảy ra!</h3>
        <p>Trang gặp sự cố ngoài ý muốn. Em hãy tải lại trang hoặc về trang chủ nhé.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn" onClick={() => window.location.reload()}>Tải lại trang</button>
          <a className="btn btn--ghost" href={import.meta.env.BASE_URL}>Về trang chủ</a>
        </div>
      </div>
    );
  }
}
