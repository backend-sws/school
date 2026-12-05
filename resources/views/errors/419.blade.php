@extends('errors.layout')

@section('code', '419')
@section('badge', 'Error 419 • Session Expired')
@section('styled_code')
    4<span>1</span>9
@endsection
@section('title', 'Page Expired')
@section('message', 'Your security session has expired due to inactivity. Please refresh the page or sign in again to continue safely.')
@section('extra_action')
    <a href="{{ url()->current() }}" class="btn btn-secondary">Refresh Page</a>
@endsection
