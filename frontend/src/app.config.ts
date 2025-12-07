export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/schedule/index',
    'pages/standings/index',
    'pages/teams/index',
    'pages/match-detail/index',
    'pages/team-detail/index',
    'pages/admin/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '足球赛事管理',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#999',
    selectedColor: '#1f90f0',
    backgroundColor: '#fafafa',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页'
        // iconPath: 'images/tab-home.png',
        // selectedIconPath: 'images/tab-home-active.png'
      },
      {
        pagePath: 'pages/schedule/index',
        text: '赛程'
        // iconPath: 'images/tab-schedule.png',
        // selectedIconPath: 'images/tab-schedule-active.png'
      },
      {
        pagePath: 'pages/standings/index',
        text: '排名'
        // iconPath: 'images/tab-standings.png',
        // selectedIconPath: 'images/tab-standings-active.png'
      },
      {
        pagePath: 'pages/teams/index',
        text: '球队'
        // iconPath: 'images/tab-teams.png',
        // selectedIconPath: 'images/tab-teams-active.png'
      }
    ]
  }
})
