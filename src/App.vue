<template>
  <q-layout view="hHh lpR fFf">
    <q-header bordered class="bg-white text-dark">
      <q-toolbar>
        <q-toolbar-title>Findings</q-toolbar-title>
        <q-tabs shrink inline-label active-color="primary">
          <q-route-tab to="/" exact label="Teil 1: Übersicht" />
          <q-route-tab to="/review" exact label="Teil 2: Review" />
        </q-tabs>
      </q-toolbar>
    </q-header>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
