import Link from 'next/link';

const videos = [
  { name: '周杰倫 Jay Chou【稻香】Official MV', member: 'jackyhow', views: '12,458', comments: 23, date: '2008-05-22' },
  { name: '蔡依林 Jolin Tsai【妥協】Official MV', member: 'lovejolin', views: '8,765', comments: 18, date: '2008-05-22' },
  { name: '五月天 Mayday【突然好想你】官方完整版MV', member: 'starrysky', views: '15,632', comments: 31, date: '2008-05-21' },
  { name: 'S.H.E【中國話】Official MV', member: 'musiclife', views: '6,542', comments: 14, date: '2008-05-21' },
  { name: '王力宏 Leehom Wang【唯一】Official MV', member: 'encorewu', views: '7,321', comments: 9, date: '2008-05-20' },
  { name: '張韶涵 Angela Zhang【隱形的翅膀】Official MV', member: 'jackyhow', views: '9,876', comments: 20, date: '2008-05-20' },
  { name: '林俊傑 JJ Lin【曹操】Official MV', member: 'lovejolin', views: '6,210', comments: 11, date: '2008-05-20' },
  { name: '楊丞琳 Rainie Yang【曖昧】Official MV', member: 'starrysky', views: '5,489', comments: 9, date: '2008-05-19' },
];

export function MvList() {
  return <><table className="mv-table"><thead><tr><th>MV名稱／歌手</th><th>提供者</th><th>提供日期</th><th>點閱</th><th>回應</th></tr></thead><tbody>{videos.map((video, index) => <tr key={video.name}><td><span className="row-number">{index + 1}.</span><Link href={`/watch/${encodeURIComponent(video.name)}`}>{video.name}</Link></td><td><Link href={`/member/${video.member}`}>{video.member}</Link></td><td>{video.date}</td><td>{video.views}</td><td>{video.comments}</td></tr>)}</tbody></table><nav className="pagination" aria-label="分頁"><button className="active" type="button" aria-current="page">1</button>{[2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => <button type="button" key={number}>{number}</button>)}<span>…</span><button type="button">下一頁 »</button><button type="button">最後頁 »</button></nav></>;
}
