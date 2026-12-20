-- The public site and the registration form now say "Web and Mobile App Development".
-- The seed in 20261123100004 created the old title, so rename the row it made. Rows an admin already renamed are left alone.
update public.services
   set title = 'Web and Mobile App Development'
 where scene = 'dev'
   and title = 'Web and Mobile Development';
