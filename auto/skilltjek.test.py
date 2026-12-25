import skilltjek as s
fejl, obs = s.tjek({'yt': {'title': 'x' * 101, 'description': 'ok'}, 'b': [['We leverage it.']]})
assert any('titel' in f for f in fejl) and any('leverage' in o for o in obs), (fejl, obs)
assert s.sek('PT1M9S') == 69 and s.stamp(61.5) == '00:01:01,500'
print('ok')
