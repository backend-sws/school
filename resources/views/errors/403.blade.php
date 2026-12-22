@extends('errors.layout')

@section('code', '403')
@section('badge', 'Error 403 • Access Restricted')
@section('styled_code')
    4<span>0</span>3
@endsection
@section('title', 'Access Denied')
@section('message')
    {{ isset($exception) && $exception->getMessage() ? $exception->getMessage() : 'You do not have permission to open this page or perform this action. Please sign in with an authorized account or contact the school administrator.' }}
@endsection
@section('extra_action')
    <a href="{{ url('/login') }}" class="btn btn-secondary">Sign In / Portal</a>
@endsection
