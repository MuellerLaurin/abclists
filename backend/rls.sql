
-- 1. Select: users can only see their own lists
create policy "Users can select their own lists"
on abclists
for select
to authenticated
using (auth.uid() = user_id);

-- 2. Insert: users can only insert rows where user_id = their uid
create policy "Users can insert their own lists"
on abclists
for insert
to authenticated
with check (auth.uid() = user_id);

-- 3. Update: users can only update their own lists
create policy "Users can update their own lists"
on abclists
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- 4. Delete: users can only delete their own lists
create policy "Users can delete their own lists"
on abclists
for delete
to authenticated
using (auth.uid() = user_id);




-- SELECT: only versions of lists the user owns
create policy "Users can select versions of their own abclists"
on abclist_versions
for select
to authenticated
using (
  exists (
    select 1
    from abclists l
    where l.id = abclist_versions.abclist_id
      and l.user_id = auth.uid()
  )
);

-- INSERT: can only insert versions into lists the user owns
create policy "Users can insert versions for their own abclists"
on abclist_versions
for insert
to authenticated
with check (
  exists (
    select 1
    from abclists l
    where l.id = abclist_versions.abclist_id
      and l.user_id = auth.uid()
  )
);

-- UPDATE
create policy "Users can update versions of their own abclists"
on abclist_versions
for update
to authenticated
using (
  exists (
    select 1
    from abclists l
    where l.id = abclist_versions.abclist_id
      and l.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from abclists l
    where l.id = abclist_versions.abclist_id
      and l.user_id = auth.uid()
  )
);

-- DELETE
create policy "Users can delete versions of their own abclists"
on abclist_versions
for delete
to authenticated
using (
  exists (
    select 1
    from abclists l
    where l.id = abclist_versions.abclist_id
      and l.user_id = auth.uid()
  )
);



-- SELECT
create policy "Users can select words in their own abclists"
on abclist_words
for select
to authenticated
using (
  exists (
    select 1
    from abclist_versions v
    join abclists l on l.id = v.abclist_id
    where v.id = abclist_words.version_id
      and l.user_id = auth.uid()
  )
);

-- INSERT
create policy "Users can insert words into their own abclists"
on abclist_words
for insert
to authenticated
with check (
  exists (
    select 1
    from abclist_versions v
    join abclists l on l.id = v.abclist_id
    where v.id = abclist_words.version_id
      and l.user_id = auth.uid()
  )
);

-- UPDATE
create policy "Users can update words in their own abclists"
on abclist_words
for update
to authenticated
using (
  exists (
    select 1
    from abclist_versions v
    join abclists l on l.id = v.abclist_id
    where v.id = abclist_words.version_id
      and l.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from abclist_versions v
    join abclists l on l.id = v.abclist_id
    where v.id = abclist_words.version_id
      and l.user_id = auth.uid()
  )
);

-- DELETE
create policy "Users can delete words in their own abclists"
on abclist_words
for delete
to authenticated
using (
  exists (
    select 1
    from abclist_versions v
    join abclists l on l.id = v.abclist_id
    where v.id = abclist_words.version_id
      and l.user_id = auth.uid()
  )
);



