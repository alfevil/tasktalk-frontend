export default function Avatar({ user, size = 8 }) {
  const initials = (user?.display_name || user?.username || '?')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['bg-purple-500','bg-blue-500','bg-green-500','bg-yellow-500','bg-red-500','bg-pink-500','bg-indigo-500'];
  const color = colors[(user?.username?.charCodeAt(0) || 0) % colors.length];

  if (user?.avatar_url) {
    return <img src={user.avatar_url} alt="" className={`w-${size} h-${size} rounded-full object-cover flex-shrink-0`} />;
  }
  return (
    <div className={`w-${size} h-${size} ${color} rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold`}
      style={{ fontSize: size < 8 ? '10px' : '13px' }}>
      {initials}
    </div>
  );
}
