import Image from 'next/image';
import logo from '../public/logo.png';

export default function Logo() {
  return <Image className="deai-logo" src={logo} alt="DeAI Technology" loading="eager" />;
}
