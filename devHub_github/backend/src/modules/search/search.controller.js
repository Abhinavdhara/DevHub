import User from "../users/user.model.js";

export const globalSearch = async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private"); // 🧠 Disable caching


  const q = req.query.query?.trim();
  const type = req.query.type || "all";
  if (!q) return res.json({ items: [] });

  try {
    // More robust, case-insensitive, partial search
    const queryRegex = { $regex: q, $options: "i" };

    const pick = (docs, kind) =>
      docs.map((d) => ({
        kind,
        id: d._id,
        title: d.name || d.username,
        description: d.bio || "",
        username: d.username,
        avatarUrl: d.avatarUrl,
      }));

    if (type === "accounts") {
      const users = await User.find({
        $or: [{ username: queryRegex }, { name: queryRegex }],
      }).select("username name avatarUrl bio");
      return res.json({ items: pick(users, "account") });
    }

    // Default: all (for now only accounts)
    const users = await User.find({
      $or: [{ username: queryRegex }, { name: queryRegex }],
    })
      .select("username name avatarUrl bio")
      .limit(10);

    res.json({ items: pick(users, "account") });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
