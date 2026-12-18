import './globals.css';

export const metadata={title:'پنل مدیریت | استادبانک',description:'مدیریت اطلاعات استادان دانشگاه آزاد اسلامشهر',robots:{index:false,follow:false}};
export default function RootLayout({children}) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
