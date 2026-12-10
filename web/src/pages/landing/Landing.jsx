import { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { APP_NAME } from '../../brand.js';
import AuthDialog from './AuthDialog.jsx';
import { ThemeButton } from '../../components/ThemeControls.jsx';
import './landing.css';

const WEEK = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function HeroVisual() {
  return (
    <div className="lp-visual" aria-hidden="true">
      <div className="lp-win">
        <div className="lp-rail">
          <span className="logo">T</span>
          <i className="on" /><i /><i /><i />
        </div>
        <div className="lp-win-main">
          <span className="eyebrow">Hôm nay · Thứ 4, 02/12</span>
          <div className="lp-today-head">
            <b>Chữa Listening Test 6</b>
            <span className="ring sm" style={{ '--p': '50%' }}><span>2/4</span></span>
          </div>
          <div className="lp-pills"><span className="pill orange">Chữa Listening</span><span className="pill grey">Khoảng 2 giờ</span></div>
          <ul>
            <li><i className="tick-s on" />Ôn 20 thẻ từ</li>
            <li><i className="tick-s on" />Nghe lại Part 3</li>
            <li><i className="tick-s" />Chép chính tả Part 4</li>
            <li><i className="tick-s" />Ghi chú cho người kèm</li>
          </ul>
          <span className="btn sm lp-fake-btn">Hoàn thành hôm nay</span>
        </div>
      </div>
      <div className="lp-week">
        <div className="lp-week-head"><b>7 ngày qua</b><span className="pill green">6 ngày liền</span></div>
        <div className="lp-week-grid">
          {WEEK.map(d => <span key={d}>{d}</span>)}
          {['on', 'on', 'on', 'on', 'on', 'on', 'today'].map((c, i) => <i key={i} className={c} />)}
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    title: 'Kho từ theo chủ đề',
    text: '6.580 thẻ chia theo ETS, Economy, YBM, Part 1… Học bằng thẻ lật, trắc nghiệm, gõ lại từ và nghe phát âm.',
    art: (
      <div className="lp-flash">
        <span className="pill green">Đã thuộc</span>
        <b>invoice</b><span className="ipa">/ˈɪn.vɔɪs/</span><span className="vi">hoá đơn</span>
      </div>
    ),
  },
  {
    title: 'Lộ trình từng ngày',
    text: 'Mỗi ngày có sẵn việc cần làm: học thẻ, làm đề, chữa bài. Điểm từ study4 tự vẽ thành biểu đồ theo từng Part.',
    art: (
      <div className="parts lp-bars">
        {[['Part 1', 83, 'l'], ['Part 2', 72, 'l'], ['Part 5', 67, 'r'], ['Part 6', 62, 'r'], ['Part 7', 56, 'w']].map(([p, v, k]) => (
          <div key={p} className={'pbar' + (k === 'l' ? ' lis' : '') + (k === 'w' ? ' worst' : '')}><span>{p}</span><span className="track"><i style={{ width: v + '%' }} /></span><b>{v}%</b></div>
        ))}
      </div>
    ),
  },
  {
    title: 'Người kèm theo dõi',
    tag: 'Thông báo sắp có',
    text: 'Người kèm xem lịch học, điểm từng Part và ghi chú của bạn. Bạn học xong là họ biết ngay.',
    art: (
      <div className="lp-cal">
        {['on', 'on', 'on', 'miss', 'on', 'on', 'rest', 'on', 'on', 'today', '', '', '', ''].map((c, i) => <i key={i} className={c} />)}
      </div>
    ),
  },
];

const STEPS = [
  ['Mở app', 'Trang Hôm nay cho biết tối nay cần làm gì: ôn bao nhiêu thẻ, làm đề nào, chữa phần nào.'],
  ['Học và tích từng việc', 'Ôn thẻ, làm đề, chữa bài. Xong việc nào tích việc đó, điểm study4 đồng bộ vào lộ trình.'],
  ['Bấm Hoàn thành', 'Hôm nay được đánh dấu xong, chuỗi ngày học tăng thêm một. Người kèm thấy ngay trên lịch.'],
];

const FAQ = [
  ['Làm sao để có tài khoản?', 'Hiện app chỉ dành cho người được mời, tài khoản do người quản lý tạo. Đăng ký tự do sẽ mở sau.'],
  ['Dùng trên điện thoại được không?', 'Được. Mở bằng Safari hoặc Chrome, chọn "Thêm vào màn hình chính". App vẫn mở được khi mất mạng.'],
  ['App có mất phí không?', 'Không. App chạy trên gói miễn phí của Cloudflare và Firebase.'],
];

export default function Landing() {
  const { pathname } = useLocation();
  const mode = pathname === '/login' ? 'login' : pathname === '/signup' ? 'signup' : null;
  const opener = useRef(null);
  const remember = e => { opener.current = e.currentTarget; };

  return (
    <div className="lp">
      <div className="lp-page" {...(mode ? { inert: '', 'aria-hidden': 'true' } : {})}>
        <header className="lp-header">
          <div className="lp-wrap lp-header-in">
            <Link className="brand" to="/"><span className="logo" aria-hidden="true">T</span><b>{APP_NAME}</b></Link>
            <nav className="lp-nav" aria-label="Trang">
              <a href="#tinh-nang">Tính năng</a>
              <a href="#cach-dung">Cách dùng</a>
              <a href="#hoi-dap">Hỏi đáp</a>
            </nav>
            <ThemeButton className="lp-theme" />
            <Link className="btn sm lp-login" to="/login" onClick={remember}>Đăng nhập</Link>
          </div>
        </header>

        <main>
          <section className="lp-wrap lp-hero">
            <div className="lp-hero-copy enter">
              <span className="pill blue lp-kicker"><Icon name="target" size={14} />TOEIC 700+ trong 16 tuần</span>
              <h1>Mỗi ngày xong thêm một buổi.</h1>
              <p className="lp-lead">Kho từ vựng, việc cần làm cho từng ngày, và một người kèm luôn biết hôm nay bạn đã học xong chưa.</p>
              <div className="lp-cta">
                <Link className="btn lg" to="/login" onClick={remember}>Đăng nhập<Icon name="arrowR" size={17} className="go" /></Link>
                <a className="btn ghost lg" href="#cach-dung">Xem cách dùng</a>
              </div>
              <p className="lp-fine">Hiện dành cho người được mời. Đăng ký sẽ mở sau.</p>
            </div>
            <HeroVisual />
          </section>

          <section className="lp-wrap" aria-label="Con số">
            <dl className="tiles four lp-facts">
              <div className="tile"><dd>Thẻ từ vựng</dd><dt>6.580</dt></div>
              <div className="tile"><dd>Nhóm chủ đề</dd><dt>13</dt></div>
              <div className="tile"><dd>Ngày lộ trình</dd><dt>112</dt></div>
              <div className="tile"><dd>Chi phí</dd><dt>0đ</dt></div>
            </dl>
          </section>

          <section id="tinh-nang" className="lp-wrap lp-sec">
            <span className="lp-eyebrow">Tính năng</span>
            <h2>Một app, đủ ba việc mỗi tối</h2>
            <div className="lp-features">
              {FEATURES.map(f => (
                <article key={f.title} className="card lp-feature">
                  <div className="lp-art" aria-hidden="true">{f.art}</div>
                  <div className="lp-feature-tx">
                    <div className="lp-feature-h"><h3>{f.title}</h3>{f.tag && <span className="pill amber">{f.tag}</span>}</div>
                    <p>{f.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="cach-dung" className="lp-wrap lp-sec">
            <span className="lp-eyebrow">Cách dùng</span>
            <h2>Ba bước mỗi tối</h2>
            <ol className="lp-steps">
              {STEPS.map(([t, d], i) => (
                <li key={t} className={'card' + (i === 2 ? ' last' : '')}>
                  <span className="lp-step-n">{i === 2 ? <Icon name="check" size={18} strokeWidth={2.5} /> : i + 1}</span>
                  <b>{t}</b>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="lp-wrap lp-sec">
            <span className="lp-eyebrow">Hai vai trò</span>
            <h2>Một người học, một người kèm</h2>
            <div className="lp-roles">
              <div className="card lp-role">
                <div className="lp-role-h"><span className="avatar">H</span><div><h3>Người học</h3><small>Học và tích từng việc</small></div></div>
                <ul>
                  <li>Hôm nay: việc cần làm và nút Hoàn thành</li>
                  <li>Kho từ: học thẻ, ôn lại thẻ chưa thuộc</li>
                  <li>Lộ trình: 16 tuần, điểm từng đề, từng Part</li>
                  <li>Nhắc học lúc 20:00 nếu hôm đó chưa xong</li>
                </ul>
              </div>
              <div className="card lp-role alt">
                <div className="lp-role-h"><span className="avatar c">N</span><div><h3>Người kèm</h3><small>Chỉ xem, không sửa</small></div></div>
                <ul>
                  <li>Lịch tháng: ngày nào học, ngày nào bỏ</li>
                  <li>Chi tiết ngày: điểm, việc đã làm, ghi chú</li>
                  <li>Chỉ xem, không sửa được tiến độ</li>
                  <li>Báo tin khi người học hoàn thành</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="hoi-dap" className="lp-wrap lp-sec">
            <span className="lp-eyebrow">Hỏi đáp</span>
            <h2>Câu hỏi hay gặp</h2>
            <div className="lp-faq">
              {FAQ.map(([q, a], i) => (
                <details key={q} className="card" open={i === 0}>
                  <summary>{q}<Icon name="next" size={16} className="chev" /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="lp-wrap lp-sec">
            <div className="card hero lp-final">
              <div>
                <div className="lp-final-dots" aria-hidden="true"><i /><i /><i /><i className="today" /></div>
                <h2>Tối nay xong buổi tiếp theo.</h2>
                <p>Mở app, làm từng việc, bấm Hoàn thành.</p>
              </div>
              <Link className="btn lg" to="/login" onClick={remember}>Đăng nhập<Icon name="arrowR" size={17} className="go" /></Link>
            </div>
          </section>
        </main>

        <footer className="lp-wrap lp-footer">
          <span>© 2026 {APP_NAME}</span>
          <span className="lp-footer-links">
            <a href="#tinh-nang">Tính năng</a>
            <a href="#hoi-dap">Hỏi đáp</a>
            <Link to="/login" onClick={remember}>Đăng nhập</Link>
          </span>
        </footer>
      </div>
      {mode && <AuthDialog mode={mode} opener={opener} />}
    </div>
  );
}
